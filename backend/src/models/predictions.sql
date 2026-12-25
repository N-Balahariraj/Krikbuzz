
CREATE TABLE Predictions(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users(id),
    match_id TEXT REFERENCES Matches(id),
    inning_no INTEGER NOT NULL,
    over_no INTEGER NOT NULL,
    bucket_no INTEGER NOT NULL,
    prediction_min INTEGER NOT NULL,
    prediction_max INTEGER NOT NULL
)