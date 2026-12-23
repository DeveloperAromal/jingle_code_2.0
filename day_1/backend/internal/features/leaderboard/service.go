package leaderboard

import "context"

const topPlayers = 100

type Service interface {
	Overall(ctx context.Context, userID int64) (LeaderboardResponse, error)
}

type service struct {
	repo Repository
}

func NewService(repo Repository) Service {
	return &service{repo: repo}
}

func (srv *service) Overall(ctx context.Context, userID int64) (LeaderboardResponse, error) {
	result, err := srv.repo.Overall(ctx, userID, topPlayers)
	if err != nil {
		return LeaderboardResponse{}, ErrInternal
	}
	return result, nil
}
