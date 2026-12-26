
CREATE TABLE Predictions(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES Users(id),
    match_id TEXT NOT NULL REFERENCES Matches(id),
    inning_no INTEGER NOT NULL,
    over_no INTEGER NOT NULL,
    bucket TEXT NOT NULL
        CHECK(bucket IN ('0-5','6-10','11+')),
    UNIQUE(user_id, match_id, inning_no, over_no)
);