package leaderboard

type EntryModel struct {
	Rank        int64  `json:"rank"`
	UserID      int64  `json:"user_id"`
	Nickname    string `json:"nickname"`
	TotalScore  int64  `json:"total_score"`
	GamesPlayed int64  `json:"games_played"`
}

// LeaderboardResponse has the top players. Me is null until the user has
// finished a game, and is filled in even when they're below the top players.
type LeaderboardResponse struct {
	Players []EntryModel `json:"players"`
	Me      *EntryModel  `json:"me"`
}
