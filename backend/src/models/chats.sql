
CREATE TABLE Chats(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id TEXT REFERENCES Matches(id),
    user_id UUID REFERENCES Users(id),
    chat TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() 
)