package game

import "errors"

var (
	ErrInternal          = errors.New("We couldn't complete your game request right now. Please try again.")
	ErrGameNotFound      = errors.New("This game doesn't exist or you haven't joined it.")
	ErrWrongJoinCode     = errors.New("No open game uses this code. Check it and try again.")
	ErrQuizNotReady      = errors.New("Choose one of your published quizzes with at least one question.")
	ErrInvalidMove       = errors.New("The game can't move to this step right now.")
	ErrCannotSchedule    = errors.New("Only the host can set a start time, and only before the game starts.")
	ErrNoMoreQuestions   = errors.New("There are no more questions. Finish the game.")
	ErrAnswersClosed     = errors.New("This question isn't accepting answers.")
	ErrAlreadyAnswered   = errors.New("You've already answered this question.")
	ErrOptionNotFound    = errors.New("This option isn't part of the quiz.")
	ErrLeaderboardHidden = errors.New("The leaderboard opens when the question ends.")
	ErrGameNotFinished   = errors.New("Practice opens after the game is finished.")
	ErrAttemptNotFound   = errors.New("This practice attempt or option doesn't exist.")
)
