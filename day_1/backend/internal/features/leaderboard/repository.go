package leaderboard

import (
	"context"
	"database/sql"
)

type Repository interface {
	Overall(ctx context.Context, userID int64, limit int) (LeaderboardResponse, error)
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (repo *repository) Overall(ctx context.Context, userID int64, limit int) (LeaderboardResponse, error) {
	result := LeaderboardResponse{Players: []EntryModel{}}

	rows, err := repo.db.QueryContext(ctx, OverallQuery, userID, limit)
	if err != nil {
		return result, err
	}
	defer rows.Close()

	for rows.Next() {
		var entry EntryModel
		var isTop bool

		if err := rows.Scan(
			&entry.Rank,
			&entry.UserID,
			&entry.Nickname,
			&entry.TotalScore,
			&entry.GamesPlayed,
			&isTop,
		); err != nil {
			return result, err
		}

		if isTop {
			result.Players = append(result.Players, entry)
		}
		if entry.UserID == userID {
			result.Me = &entry
		}
	}

	return result, rows.Err()
}
