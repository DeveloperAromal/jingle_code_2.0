package auth

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
)

func setSessionTokenCookie(c *gin.Context, token string, maxAge int) {
	forwardedProto := strings.TrimSpace(strings.Split(c.GetHeader("X-Forwarded-Proto"), ",")[0])
	isSecure := os.Getenv("ENVIRONMENT") == "production" ||
		c.Request.TLS != nil ||
		strings.EqualFold(forwardedProto, "https")

	sameSite := http.SameSiteLaxMode
	if isSecure {
		sameSite = http.SameSiteNoneMode
	}

	c.SetSameSite(sameSite)
	c.SetCookie("session_token", token, maxAge, "/", "", isSecure, true)
}
