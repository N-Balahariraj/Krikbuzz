
CREATE TABLE Chats(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id TEXT NOT NULL REFERENCES Matches(id),
    user_id UUID NOT NULL REFERENCES Users(id),
    chat TEXT NOT NULL CHECK (char_length(trim(chat)) BETWEEN 1 AND 500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now() 
);