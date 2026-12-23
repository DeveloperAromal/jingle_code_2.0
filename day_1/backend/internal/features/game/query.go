package game

const CreateGameQuery = `
	INSERT INTO games
		(
			quiz_id,
			created_by
		)
	SELECT q.id, $2::bigint
	FROM quizzes q
	WHERE q.id = $1
		AND q.created_by = $2
		AND q.is_published
		AND EXISTS (SELECT 1 FROM questions WHERE quiz_id = q.id)
	RETURNING id
`

// selectGames only returns games that the user hosts or has joined.
const selectGames = `
	SELECT g.id, g.quiz_id, q.title, g.join_code, g.status, g.created_by = $1,
		(SELECT COUNT(*) FROM game_participants WHERE game_id = g.id),
		(SELECT COUNT(*) FROM questions WHERE quiz_id = g.quiz_id),
		(SELECT COUNT(*) FROM game_answers
			WHERE game_id = g.id AND question_id = g.current_question_id),
		g.current_question_id, g.question_opened_at, g.question_closes_at,
		g.starts_at, g.ended_at, g.created_at, now()
	FROM games g
	INNER JOIN quizzes q ON q.id = g.quiz_id
	WHERE (
		g.created_by = $1
		OR EXISTS (SELECT 1 FROM game_participants WHERE game_id = g.id AND user_id = $1)
	)
`

const ListGamesQuery = selectGames + `
	ORDER BY g.created_at DESC, g.id DESC
`

const GetGameQuery = selectGames + `
	AND g.id = $2
`

const JoinGameQuery = `
	INSERT INTO game_participants
		(
			game_id,
			user_id,
			nickname
		)
	SELECT id, $2::bigint, $3::text
	FROM games
	WHERE join_code = $1
		AND status <> 'finished'
	ON CONFLICT (game_id, user_id) DO UPDATE SET nickname = EXCLUDED.nickname
	RETURNING game_id
`

const LockHostedGameQuery = `
	SELECT status
	FROM games
	WHERE id = $1 AND created_by = $2
	FOR UPDATE
`

const OpenNextQuestionQuery = `
	UPDATE games g
	SET status = 'question',
		current_question_id = next.id,
		question_opened_at = now(),
		question_closes_at = now() + make_interval(secs => next.time_limit_sec),
		starts_at = LEAST(g.starts_at, now())
	FROM (
		SELECT q.id, q.time_limit_sec
		FROM games current
		INNER JOIN questions q ON q.quiz_id = current.quiz_id
		LEFT JOIN questions shown ON shown.id = current.current_question_id
		WHERE current.id = $1
			AND q.position > COALESCE(shown.position, 0)
		ORDER BY q.position
		LIMIT 1
	) next
	WHERE g.id = $1
`

const SetStartTimeQuery = `
	UPDATE games
	SET starts_at = $3::timestamptz
	WHERE id = $1
		AND created_by = $2
		AND status = 'lobby'
`

const StartScheduledGameQuery = `
	UPDATE games g
	SET status = 'question',
		current_question_id = first.id,
		question_opened_at = now(),
		question_closes_at = now() + make_interval(secs => first.time_limit_sec)
	FROM (
		SELECT q.id, q.time_limit_sec
		FROM games scheduled
		INNER JOIN questions q ON q.quiz_id = scheduled.quiz_id
		WHERE scheduled.id = $1
		ORDER BY q.position
		LIMIT 1
	) first
	WHERE g.id = $1
		AND g.status = 'lobby'
		AND g.starts_at <= now()
`

const CloseQuestionQuery = `
	UPDATE games
	SET status = 'reveal'
	WHERE id = $1
		AND status = 'question'
		AND question_closes_at <= now()
`

const SetStatusQuery = `
	UPDATE games
	SET status = $2::game_status
	WHERE id = $1
`

const FinishGameQuery = `
	UPDATE games
	SET status = 'finished', current_question_id = NULL, ended_at = now()
	WHERE id = $1
`

// AnswerQuery only names the option. The score_answer trigger checks that the
// question is open, then fills in is_correct, score and answered_at.
const AnswerQuery = `
	INSERT INTO game_answers
		(
			game_id,
			user_id,
			question_id,
			option_id
		)
	SELECT $1::bigint, $2::bigint, question_id, id
	FROM options
	WHERE id = $3
`

const MyAnswerQuery = `
	SELECT option_id, is_correct, score
	FROM game_answers
	WHERE game_id = $1 AND user_id = $2 AND question_id = $3
`

const LeaderboardQuery = `
	SELECT user_id, nickname, total_score, rank
	FROM leaderboard
	WHERE game_id = $1
	ORDER BY rank, nickname, user_id
`

const StartPracticeQuery = `
	INSERT INTO practice_attempts
		(
			game_id,
			user_id
		)
	VALUES ($1, $2)
	RETURNING id, started_at
`

const ListPracticeQuery = `
	SELECT p.id, p.started_at, COUNT(a.question_id), COUNT(*) FILTER (WHERE a.is_correct)
	FROM practice_attempts p
	LEFT JOIN practice_answers a ON a.attempt_id = p.id
	WHERE p.game_id = $1 AND p.user_id = $2
	GROUP BY p.id
	ORDER BY p.started_at DESC, p.id DESC
`

// PracticeAnswerQuery relies on the check_practice_answer trigger for
// is_correct.
const PracticeAnswerQuery = `
	INSERT INTO practice_answers
		(
			attempt_id,
			question_id,
			option_id
		)
	SELECT p.id, o.question_id, o.id
	FROM practice_attempts p
	CROSS JOIN options o
	WHERE p.id = $1
		AND p.game_id = $2
		AND p.user_id = $3
		AND o.id = $4
	RETURNING question_id, is_correct
`

const CorrectOptionQuery = `
	SELECT id
	FROM options
	WHERE question_id = $1 AND is_correct
`
