package leaderboard

// OverallQuery adds up each player's scores from the per-game leaderboard view.
// It only counts finished games, so it can't give away answers in a live one,
// and shows the nickname from the player's latest game.
const OverallQuery = `
	WITH totals AS (
		SELECT l.user_id,
			(array_agg(l.nickname ORDER BY g.ended_at DESC, g.id DESC))[1] AS nickname,
			SUM(l.total_score)::bigint AS total_score,
			COUNT(*) AS games_played
		FROM leaderboard l
		INNER JOIN games g ON g.id = l.game_id
		WHERE g.status = 'finished'
		GROUP BY l.user_id
	),
	ranked AS (
		SELECT *,
			RANK() OVER (ORDER BY total_score DESC) AS rank,
			ROW_NUMBER() OVER (ORDER BY total_score DESC, nickname, user_id) AS place
		FROM totals
	)
	SELECT rank, user_id, nickname, total_score, games_played, place <= $2 AS is_top
	FROM ranked
	WHERE place <= $2 OR user_id = $1
	ORDER BY place
`
