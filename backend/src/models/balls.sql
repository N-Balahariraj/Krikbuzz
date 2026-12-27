
CREATE TABLE Balls(
    Seq INTEGER PRIMARY KEY,
    match_id TEXT NOT NULL REFERENCES Matches(id),
    inning_no INTEGER NOT NULL DEFAULT 1,
    over_no INTEGER NOT NULL,
    ball_no INTEGER NOT NULL,
    runs INTEGER NOT NULL,
    kind TEXT NOT NULL DEFAULT 'run'
        CHECK(kind IN ('run', 'wide', 'no-ball', 'wicket')),
    free_hit BOOLEAN NOT NULL DEFAULT false
);