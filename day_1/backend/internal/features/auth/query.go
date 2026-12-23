package auth

const SignupQuery = `
	INSERT INTO users 
		(
			name, 
			email, 
			password_hash
		)
	VALUES ($1, lower($2), $3)
	RETURNING id, created_at
`

const UserExistsQuery = `
	SELECT EXISTS (
		SELECT 1 FROM users WHERE lower(email) = lower($1)
	)
`

const LoginQuery = `
	SELECT id, password_hash, role
	FROM users
	WHERE lower(email) = lower($1)
`

const SessionCreationQuery = `
	INSERT INTO sessions 
		(
			user_id, 
			token_hash, 
			expired_at
		)
	VALUES ($1, $2, $3)
	RETURNING id
`

const MeQuery = `
	SELECT u.id, u.name, u.email, u.role, s.expired_at
	FROM sessions s
	INNER JOIN users u ON u.id = s.user_id
	WHERE s.token_hash = $1
		AND s.expired_at > NOW()
`

const LogoutQuery = `
	DELETE FROM sessions
	WHERE token_hash = $1
`
