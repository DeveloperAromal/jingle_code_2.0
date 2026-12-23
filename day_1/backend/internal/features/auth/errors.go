package auth

import "errors"

var (
	ErrInternal           = errors.New("We couldn't complete your account request right now. Please try again.")
	ErrInvalidCredentials = errors.New("The email or password is incorrect.")
	ErrEmailTaken         = errors.New("An account with this email already exists.")
	ErrUnauthorized       = errors.New("Your session has expired. Please log in again.")
	ErrForbidden          = errors.New("Only admins can do this.")
)
