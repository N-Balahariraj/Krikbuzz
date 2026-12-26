
CREATE TABLE Leaderboards(
    user_id UUID NOT NULL REFERENCES Users(id),
    match_id TEXT NOT NULL REFERENCES Matches(id),
    points INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY(user_id, match_id)
);