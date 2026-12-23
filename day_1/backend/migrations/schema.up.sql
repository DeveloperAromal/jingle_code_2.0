BEGIN;

CREATE TYPE user_role AS ENUM ('admin', 'user');

CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          TEXT        NOT NULL,
    email         TEXT        NOT NULL,
    password_hash TEXT        NOT NULL,
    role          user_role   NOT NULL DEFAULT 'user',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_uq ON users (lower(email));

CREATE TABLE sessions (
    id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    BIGINT      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT        NOT NULL UNIQUE,
    expired_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX ON sessions (user_id);

CREATE TABLE quizzes (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_by   BIGINT      NOT NULL REFERENCES users(id),
    title        TEXT        NOT NULL,
    description  TEXT,
    is_published BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE questions (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    quiz_id       BIGINT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    question_text TEXT   NOT NULL,
    position      INT    NOT NULL,
    points        INT    NOT NULL DEFAULT 1 CHECK (points > 0),
    time_limit_sec INT   NOT NULL DEFAULT 30 CHECK (time_limit_sec > 0),
    UNIQUE (quiz_id, position),
    UNIQUE (id, quiz_id)
);

CREATE TABLE options (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question_id BIGINT  NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    option_text TEXT    NOT NULL,
    is_correct  BOOLEAN NOT NULL DEFAULT FALSE,
    position    INT     NOT NULL,
    UNIQUE (question_id, position),
    UNIQUE (id, question_id)
);

CREATE UNIQUE INDEX one_correct_option ON options (question_id) WHERE is_correct;

CREATE TYPE game_status AS ENUM ('lobby', 'question', 'reveal', 'leaderboard', 'finished');

CREATE TABLE games (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    quiz_id             BIGINT      NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    created_by          BIGINT      NOT NULL REFERENCES users(id),
    join_code           TEXT        NOT NULL
                        DEFAULT lpad(floor(random() * 1000000)::int::text, 6, '0')
                        CHECK (join_code ~ '^[0-9]{6}$'),
    status              game_status NOT NULL DEFAULT 'lobby',
    current_question_id BIGINT,
    question_opened_at  TIMESTAMPTZ,
    question_closes_at  TIMESTAMPTZ,
    starts_at           TIMESTAMPTZ,
    ended_at            TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY (current_question_id, quiz_id)
        REFERENCES questions (id, quiz_id) DEFERRABLE INITIALLY DEFERRED,
    CHECK (status <> 'question' OR (current_question_id IS NOT NULL
           AND question_opened_at IS NOT NULL
           AND question_closes_at > question_opened_at))
);

CREATE UNIQUE INDEX active_join_code ON games (join_code) WHERE status <> 'finished';

CREATE TABLE game_participants (
    game_id   BIGINT      NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    user_id   BIGINT      NOT NULL REFERENCES users(id),
    nickname  TEXT        NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (game_id, user_id)
);

CREATE TABLE game_answers (
    game_id     BIGINT      NOT NULL,
    user_id     BIGINT      NOT NULL,
    question_id BIGINT      NOT NULL,
    option_id   BIGINT      NOT NULL,
    is_correct  BOOLEAN     NOT NULL,
    score       INT         NOT NULL,
    answered_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (game_id, user_id, question_id),
    FOREIGN KEY (game_id, user_id)
        REFERENCES game_participants (game_id, user_id) ON DELETE CASCADE,
    FOREIGN KEY (option_id, question_id)
        REFERENCES options (id, question_id) DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX ON quizzes (created_by);
CREATE INDEX ON games (quiz_id);

CREATE VIEW leaderboard AS
SELECT p.game_id,
       p.user_id,
       p.nickname,
       COALESCE(SUM(a.score), 0) AS total_score,
       RANK() OVER (PARTITION BY p.game_id
                    ORDER BY COALESCE(SUM(a.score), 0) DESC) AS rank
FROM game_participants p
LEFT JOIN game_answers a ON a.game_id = p.game_id AND a.user_id = p.user_id
GROUP BY p.game_id, p.user_id, p.nickname;

CREATE FUNCTION require_admin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = NEW.created_by AND role = 'admin') THEN
        RAISE EXCEPTION 'user % is not an admin', NEW.created_by;
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER quizzes_admin_only BEFORE INSERT OR UPDATE OF created_by ON quizzes
    FOR EACH ROW EXECUTE FUNCTION require_admin();
CREATE TRIGGER games_admin_only BEFORE INSERT OR UPDATE OF created_by ON games
    FOR EACH ROW EXECUTE FUNCTION require_admin();

CREATE FUNCTION score_answer() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    g games%ROWTYPE;
BEGIN
    SELECT * INTO g FROM games WHERE id = NEW.game_id FOR SHARE;

    IF g.status IS DISTINCT FROM 'question'
       OR g.current_question_id IS DISTINCT FROM NEW.question_id
       OR now() >= g.question_closes_at THEN
        RAISE EXCEPTION 'question is not accepting answers';
    END IF;

    NEW.answered_at := now();
    SELECT o.is_correct,
           CASE WHEN o.is_correct THEN round(q.points * 1000 * (1 - 0.5 *
                GREATEST(0, EXTRACT(EPOCH FROM now() - g.question_opened_at))
                / EXTRACT(EPOCH FROM g.question_closes_at - g.question_opened_at)))
           ELSE 0 END
      INTO NEW.is_correct, NEW.score
      FROM options o JOIN questions q ON q.id = o.question_id
     WHERE o.id = NEW.option_id AND o.question_id = NEW.question_id;
    RETURN NEW;
END $$;

CREATE TRIGGER answers_scored BEFORE INSERT ON game_answers
    FOR EACH ROW EXECUTE FUNCTION score_answer();

CREATE FUNCTION block_answer_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'answers cannot be changed';
END $$;

CREATE TRIGGER answers_locked BEFORE UPDATE ON game_answers
    FOR EACH ROW EXECUTE FUNCTION block_answer_update();

CREATE TABLE practice_attempts (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    game_id    BIGINT      NOT NULL,
    user_id    BIGINT      NOT NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY (game_id, user_id)
        REFERENCES game_participants (game_id, user_id) ON DELETE CASCADE
);
CREATE INDEX ON practice_attempts (user_id, game_id);

CREATE TABLE practice_answers (
    attempt_id  BIGINT  NOT NULL REFERENCES practice_attempts(id) ON DELETE CASCADE,
    question_id BIGINT  NOT NULL,
    option_id   BIGINT  NOT NULL,
    is_correct  BOOLEAN NOT NULL,
    PRIMARY KEY (attempt_id, question_id),
    FOREIGN KEY (option_id, question_id)
        REFERENCES options (id, question_id) DEFERRABLE INITIALLY DEFERRED
);

CREATE FUNCTION require_finished_game() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM games WHERE id = NEW.game_id AND status = 'finished') THEN
        RAISE EXCEPTION 'replay opens after the game is finished';
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER practice_after_finish BEFORE INSERT ON practice_attempts
    FOR EACH ROW EXECUTE FUNCTION require_finished_game();

CREATE FUNCTION check_practice_answer() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM practice_attempts p
        JOIN games g     ON g.id = p.game_id
        JOIN questions q ON q.quiz_id = g.quiz_id
        WHERE p.id = NEW.attempt_id AND q.id = NEW.question_id
    ) THEN
        RAISE EXCEPTION 'question is not part of this quiz';
    END IF;

    SELECT is_correct INTO NEW.is_correct
    FROM options WHERE id = NEW.option_id AND question_id = NEW.question_id;
    RETURN NEW;
END $$;

CREATE TRIGGER practice_answers_checked BEFORE INSERT ON practice_answers
    FOR EACH ROW EXECUTE FUNCTION check_practice_answer();

CREATE TRIGGER practice_answers_locked BEFORE UPDATE ON practice_answers
    FOR EACH ROW EXECUTE FUNCTION block_answer_update();

COMMIT;