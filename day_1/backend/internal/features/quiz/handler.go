package quiz

import (
	"errors"
	"net/http"
	"strings"

	"github.com/DeveloperAromal/jingle_code_2.0/internal/features/auth"
	formatter "github.com/DeveloperAromal/jingle_code_2.0/pkg/formate"
	"github.com/gin-gonic/gin"
)

const (
	invalidQuizMessage     = "Enter a title of up to 200 characters."
	invalidUpdateMessage   = "Enter a title of up to 200 characters and set is_published to true or false."
	invalidQuestionMessage = "Enter a question and at least 2 options. Points must be 1-100 and the time limit 1-3600 seconds."
)

type handler struct {
	srv Service
}

func NewHandler(srv Service) *handler {
	return &handler{srv: srv}
}

var response = formatter.NewRepository()

func (hdlr *handler) CreateQuiz(c *gin.Context) {
	var req createQuizRequest

	if err := c.ShouldBindJSON(&req); err != nil || strings.TrimSpace(req.Title) == "" {
		response.Error(c.Writer, false, http.StatusBadRequest, invalidQuizMessage)
		return
	}

	quiz, err := hdlr.srv.CreateQuiz(c.Request.Context(), QuizModel{
		CreatedBy:   auth.CurrentSession(c).User.ID,
		Title:       strings.TrimSpace(req.Title),
		Description: req.Description,
	})
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusCreated, quiz, "Quiz created")
}

func (hdlr *handler) ListQuizzes(c *gin.Context) {
	quizzes, err := hdlr.srv.ListQuizzes(c.Request.Context(), auth.CurrentSession(c).User.ID)
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusOK, quizzes, "Quizzes loaded")
}

func (hdlr *handler) GetQuiz(c *gin.Context) {
	quizID, ok := pathID(c, "quizId")
	if !ok {
		writeError(c, ErrQuizNotFound)
		return
	}

	quiz, err := hdlr.srv.GetQuiz(c.Request.Context(), quizID, auth.CurrentSession(c).User.ID)
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusOK, quiz, "Quiz loaded")
}

func (hdlr *handler) UpdateQuiz(c *gin.Context) {
	quizID, ok := pathID(c, "quizId")
	if !ok {
		writeError(c, ErrQuizNotFound)
		return
	}

	var req updateQuizRequest
	if err := c.ShouldBindJSON(&req); err != nil || strings.TrimSpace(req.Title) == "" {
		response.Error(c.Writer, false, http.StatusBadRequest, invalidUpdateMessage)
		return
	}

	quiz, err := hdlr.srv.UpdateQuiz(c.Request.Context(), QuizModel{
		ID:          quizID,
		CreatedBy:   auth.CurrentSession(c).User.ID,
		Title:       strings.TrimSpace(req.Title),
		Description: req.Description,
		IsPublished: *req.IsPublished,
	})
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusOK, quiz, "Quiz updated")
}

func (hdlr *handler) DeleteQuiz(c *gin.Context) {
	quizID, ok := pathID(c, "quizId")
	if !ok {
		writeError(c, ErrQuizNotFound)
		return
	}

	if err := hdlr.srv.DeleteQuiz(c.Request.Context(), quizID, auth.CurrentSession(c).User.ID); err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusOK, nil, "Quiz deleted")
}

func (hdlr *handler) CreateQuestion(c *gin.Context) {
	quizID, ok := pathID(c, "quizId")
	if !ok {
		writeError(c, ErrQuizNotFound)
		return
	}

	question, ok := bindQuestion(c, quizID)
	if !ok {
		return
	}

	created, err := hdlr.srv.CreateQuestion(c.Request.Context(), auth.CurrentSession(c).User.ID, question)
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusCreated, created, "Question added")
}

func (hdlr *handler) UpdateQuestion(c *gin.Context) {
	quizID, questionID, ok := questionPath(c)
	if !ok {
		return
	}

	question, ok := bindQuestion(c, quizID)
	if !ok {
		return
	}
	question.ID = questionID

	updated, err := hdlr.srv.UpdateQuestion(c.Request.Context(), auth.CurrentSession(c).User.ID, question)
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusOK, updated, "Question updated")
}

func (hdlr *handler) DeleteQuestion(c *gin.Context) {
	quizID, questionID, ok := questionPath(c)
	if !ok {
		return
	}

	err := hdlr.srv.DeleteQuestion(c.Request.Context(), auth.CurrentSession(c).User.ID, quizID, questionID)
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusOK, nil, "Question deleted")
}

func questionPath(c *gin.Context) (quizID, questionID int64, ok bool) {
	if quizID, ok = pathID(c, "quizId"); !ok {
		writeError(c, ErrQuizNotFound)
		return 0, 0, false
	}
	if questionID, ok = pathID(c, "questionId"); !ok {
		writeError(c, ErrQuestionNotFound)
		return 0, 0, false
	}
	return quizID, questionID, true
}

func bindQuestion(c *gin.Context, quizID int64) (QuestionModel, bool) {
	var req questionRequest

	if err := c.ShouldBindJSON(&req); err == nil {
		if question, valid := req.toQuestion(quizID); valid {
			return question, true
		}
	}

	response.Error(c.Writer, false, http.StatusBadRequest, invalidQuestionMessage)
	return QuestionModel{}, false
}

func writeError(c *gin.Context, err error) {
	status, message := http.StatusInternalServerError, ErrInternal.Error()

	switch {
	case errors.Is(err, ErrQuizNotFound), errors.Is(err, ErrQuestionNotFound):
		status, message = http.StatusNotFound, err.Error()
	case errors.Is(err, ErrCorrectOption):
		status, message = http.StatusBadRequest, err.Error()
	case errors.Is(err, ErrQuestionInUse):
		status, message = http.StatusConflict, err.Error()
	}

	response.Error(c.Writer, false, status, message)
}
