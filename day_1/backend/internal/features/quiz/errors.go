package quiz

import "errors"

var (
	ErrInternal         = errors.New("We couldn't complete your quiz request right now. Please try again.")
	ErrQuizNotFound     = errors.New("This quiz doesn't exist or you don't have access to it.")
	ErrQuestionNotFound = errors.New("This question doesn't exist in the quiz.")
	ErrCorrectOption    = errors.New("Mark exactly one option as correct.")
	ErrQuestionInUse    = errors.New("This question is already used in a game, so it can't be changed or deleted.")
)
