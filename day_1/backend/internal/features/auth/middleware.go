package auth

import (
	"database/sql"

	"github.com/gin-gonic/gin"
)

const sessionKey = "auth_session"

// RequireLogin rejects requests without a valid session.
func RequireLogin(db *sql.DB) gin.HandlerFunc {
	srv := NewService(NewRepository(db))

	return func(c *gin.Context) {
		token, err := c.Cookie(sessionCookie)
		if err != nil {
			writeError(c, ErrUnauthorized)
			c.Abort()
			return
		}

		session, err := srv.ME(c.Request.Context(), token)
		if err != nil {
			writeError(c, err)
			c.Abort()
			return
		}

		c.Set(sessionKey, session)
		c.Next()
	}
}

// RequireAdmin rejects users who aren't admins. Use it after RequireLogin.
func RequireAdmin(c *gin.Context) {
	if CurrentSession(c).User.Role != "admin" {
		writeError(c, ErrForbidden)
		c.Abort()
		return
	}
	c.Next()
}

// CurrentSession returns the session that RequireLogin stored.
func CurrentSession(c *gin.Context) SessionResponse {
	return c.MustGet(sessionKey).(SessionResponse)
}
