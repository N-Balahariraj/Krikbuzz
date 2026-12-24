CREATE TABLE Users(
    id UUID PRIMARY KEY default gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL default 'fan'
        CHECK(role IN ('admin', 'fan')),
    points INTEGER NOT NULL default 0,
    created_at TIMESTAMPTZ default now()
);