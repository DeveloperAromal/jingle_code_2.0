package quiz

const CreateQuizQuery = `
	INSERT INTO quizzes
		(
			created_by,
			title,
			description
		)
	VALUES ($1, $2, $3)
	RETURNING id, is_published, created_at
`

const ListQuizzesQuery = `
	SELECT id, created_by, title, description, is_published, created_at
	FROM quizzes
	WHERE created_by = $1 OR is_published
	ORDER BY created_at DESC, id DESC
`

const GetQuizQuery = `
	SELECT id, created_by, title, description, is_published, created_at
	FROM quizzes
	WHERE id = $1
		AND (created_by = $2 OR is_published)
`

const UpdateQuizQuery = `
	UPDATE quizzes
	SET title = $3, description = $4, is_published = $5
	WHERE id = $1 AND created_by = $2
	RETURNING created_at
`

const DeleteQuizQuery = `
	DELETE FROM quizzes
	WHERE id = $1 AND created_by = $2
`

// LockOwnedQuizQuery checks ownership and stops two requests from picking the
// same question position.
const LockOwnedQuizQuery = `
	SELECT id
	FROM quizzes
	WHERE id = $1 AND created_by = $2
	FOR UPDATE
`

const ListQuestionsQuery = `
	SELECT id, quiz_id, question_text, position, points, time_limit_sec
	FROM questions
	WHERE quiz_id = $1
	ORDER BY position
`

const ListOptionsQuery = `
	SELECT o.question_id, o.id, o.option_text, o.is_correct, o.position
	FROM options o
	INNER JOIN questions q ON q.id = o.question_id
	WHERE q.quiz_id = $1
	ORDER BY o.question_id, o.position
`

const CreateQuestionQuery = `
	INSERT INTO questions
		(
			quiz_id,
			question_text,
			position,
			points,
			time_limit_sec
		)
	SELECT $1, $2, COALESCE(MAX(position), 0) + 1, $3, $4
	FROM questions
	WHERE quiz_id = $1
	RETURNING id, position
`

const UpdateQuestionQuery = `
	UPDATE questions
	SET question_text = $3, points = $4, time_limit_sec = $5
	WHERE id = $1 AND quiz_id = $2
	RETURNING position
`

const DeleteQuestionQuery = `
	DELETE FROM questions
	WHERE id = $1 AND quiz_id = $2
`

const CreateOptionQuery = `
	INSERT INTO options
		(
			question_id,
			option_text,
			is_correct,
			position
		)
	VALUES ($1, $2, $3, $4)
	RETURNING id
`

const DeleteOptionsQuery = `
	DELETE FROM options
	WHERE question_id = $1
`
