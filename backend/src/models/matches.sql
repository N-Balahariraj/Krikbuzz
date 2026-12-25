
CREATE TABLE Matches(
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL 
        CHECK(status IN ('live', 'dead')),
    total_overs INTEGER NOT NULL DEFAULT 10,
    inning_1_runs INTEGER NOT NULL DEFAULT 0,
    inning_1_wickets INTEGER NOT NULL DEFAULT 0,
    inning_2_runs INTEGER NOT NULL DEFAULT 0,
    inning_2_wickets INTEGER NOT NULL DEFAULT 0,
    target INTEGER NOT NULL DEFAULT 0,
    last_seq INTEGER NOT NULL 
);