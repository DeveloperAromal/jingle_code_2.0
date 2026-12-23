package auth

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	hashing "github.com/DeveloperAromal/jingle_code_2.0/pkg/hashing"
)

const sessionDuration = 7 * 24 * time.Hour

type Service interface {
	Signup(ctx context.Context, user UserModel) (UserModel, error)
	Login(ctx context.Context, cred LoginUserModel) (string, error)
	ME(ctx context.Context, token string) (SessionResponse, error)
	Logout(ctx context.Context, token string) error
}

type service struct {
	repo Repository
}

func NewService(repo Repository) Service {
	return &service{repo: repo}
}

func (srv *service) createSession(ctx context.Context, userID int64) (string, error) {
	algo := hashing.NewAlgo()

	token, err := algo.RandomToken()
	if err != nil {
		return "", ErrInternal
	}

	tokenHash, err := algo.CreateSHA(token)
	if err != nil {
		return "", ErrInternal
	}

	_, err = srv.repo.CreateSession(ctx, SessionModel{
		UserID:    userID,
		TokenHash: tokenHash,
		ExpiresAt: time.Now().Add(sessionDuration),
	})
	if err != nil {
		return "", ErrInternal
	}

	return token, nil
}

func (srv *service) Signup(ctx context.Context, user UserModel) (UserModel, error) {
	passHash, err := hashing.NewAlgo().HashPassword(user.Password)
	if err != nil {
		return UserModel{}, ErrInternal
	}
	user.Password = passHash

	created, err := srv.repo.Signup(ctx, user)
	if err != nil {
		if strings.Contains(err.Error(), "users_email_uq") {
			return UserModel{}, ErrEmailTaken
		}
		return UserModel{}, ErrInternal
	}

	created.Password = ""
	created.Role = "user"
	return created, nil
}

func (srv *service) Login(ctx context.Context, cred LoginUserModel) (string, error) {
	user, err := srv.repo.Login(ctx, cred.Email)
	if errors.Is(err, sql.ErrNoRows) {
		return "", ErrInvalidCredentials
	}
	if err != nil {
		return "", ErrInternal
	}

	isValid, err := hashing.NewAlgo().ComparePasswordHash(cred.Password, user.Password)
	if err != nil {
		return "", ErrInternal
	}
	if !isValid {
		return "", ErrInvalidCredentials
	}

	return srv.createSession(ctx, user.ID)
}

func (srv *service) ME(ctx context.Context, token string) (SessionResponse, error) {
	tokenHash, err := hashing.NewAlgo().CreateSHA(token)
	if err != nil {
		return SessionResponse{}, ErrInternal
	}

	me, err := srv.repo.ME(ctx, tokenHash)
	if errors.Is(err, sql.ErrNoRows) {
		return SessionResponse{}, ErrUnauthorized
	}
	if err != nil {
		return SessionResponse{}, ErrInternal
	}

	return me, nil
}

func (srv *service) Logout(ctx context.Context, token string) error {
	tokenHash, err := hashing.NewAlgo().CreateSHA(token)
	if err != nil {
		return ErrInternal
	}

	if err := srv.repo.Logout(ctx, tokenHash); err != nil {
		return ErrInternal
	}
	return nil
}
