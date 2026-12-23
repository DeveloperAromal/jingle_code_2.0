package auth

import (
	"errors"
	"net/http"
	"strings"

	formatter "github.com/DeveloperAromal/jingle_code_2.0/pkg/formate"
	"github.com/gin-gonic/gin"
)

const sessionCookie = "session_token"

type handler struct {
	srv Service
}

func NewHandler(srv Service) *handler {
	return &handler{srv: srv}
}

var response = formatter.NewRepository()

func (hdlr *handler) SignupNewUser(c *gin.Context) {
	var req signupRequest

	if err := c.ShouldBindJSON(&req); err != nil || strings.TrimSpace(req.Name) == "" {
		response.Error(c.Writer, false, http.StatusBadRequest,
			"Enter a name, a valid email and a password of at least 8 characters.")
		return
	}

	result, err := hdlr.srv.Signup(c.Request.Context(), UserModel{
		Name:     strings.TrimSpace(req.Name),
		Email:    strings.ToLower(req.Email),
		Password: req.Password,
	})
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusCreated, result, "Successfully created user")
}

func (hdlr *handler) LoginUser(c *gin.Context) {
	var req loginRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c.Writer, false, http.StatusBadRequest, "Enter your email and password.")
		return
	}

	token, err := hdlr.srv.Login(c.Request.Context(), LoginUserModel{
		Email:    req.Email,
		Password: req.Password,
	})
	if err != nil {
		writeError(c, err)
		return
	}

	setSessionTokenCookie(c, token, int(sessionDuration.Seconds()))

	response.Success(c.Writer, true, http.StatusOK, nil, "Successfully authenticated")
}

func (hdlr *handler) ME(c *gin.Context) {
	token, err := c.Cookie(sessionCookie)
	if err != nil {
		writeError(c, ErrUnauthorized)
		return
	}

	session, err := hdlr.srv.ME(c.Request.Context(), token)
	if err != nil {
		writeError(c, err)
		return
	}

	response.Success(c.Writer, true, http.StatusOK, session, "Authorized")
}

func (hdlr *handler) Logout(c *gin.Context) {
	if token, err := c.Cookie(sessionCookie); err == nil {
		if err := hdlr.srv.Logout(c.Request.Context(), token); err != nil {
			writeError(c, err)
			return
		}
	}

	setSessionTokenCookie(c, "", -1)

	response.Success(c.Writer, true, http.StatusOK, nil, "Logged out")
}

func writeError(c *gin.Context, err error) {
	status, message := http.StatusInternalServerError, ErrInternal.Error()

	switch {
	case errors.Is(err, ErrInvalidCredentials), errors.Is(err, ErrUnauthorized):
		status, message = http.StatusUnauthorized, err.Error()
	case errors.Is(err, ErrForbidden):
		status, message = http.StatusForbidden, err.Error()
	case errors.Is(err, ErrEmailTaken):
		status, message = http.StatusConflict, err.Error()
	}

	response.Error(c.Writer, false, status, message)
}
