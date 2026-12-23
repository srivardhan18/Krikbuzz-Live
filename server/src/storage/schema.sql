-- Krikbuzz Live Database Schema
-- Run this against your PostgreSQL database

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  avatar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  preferences JSONB DEFAULT '{}'
);

-- Matches table
CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status VARCHAR(50) DEFAULT 'not_started',
  tournament VARCHAR(255),
  team1 VARCHAR(255) NOT NULL,
  team2 VARCHAR(255) NOT NULL,
  venue VARCHAR(255),
  start_time TIMESTAMP WITH TIME ZONE,
  current_innings VARCHAR(10),
  winner VARCHAR(255),
  man_of_the_match VARCHAR(255),
  scorecard JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Commentary table
CREATE TABLE IF NOT EXISTS commentary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  speaker VARCHAR(50) DEFAULT 'commentator',
  text TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'commentary',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  username VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  type VARCHAR(50) NOT NULL,
  prediction TEXT NOT NULL,
  confidence INTEGER DEFAULT 50,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_commentary_match_id ON commentary(match_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_match_id ON chat_messages(match_id);
CREATE INDEX IF NOT EXISTS idx_predictions_match_id ON predictions(match_id);

-- Insert sample matches
INSERT INTO matches (status, tournament, team1, team2, venue, start_time, current_innings, scorecard)
VALUES
  ('in_progress', 'IPL 2025', 'Mumbai Indians', 'Chennai Super Kings', 'Wankhede Stadium, Mumbai', NOW() - INTERVAL '2 hours', '1st', '{
    "overs": 14,
    "balls": 3,
    "score": 128,
    "wickets": 3,
    "extras": { "wides": 2, "noBalls": 0, "byes": 1, "legByes": 2, "penaltyRuns": 0 },
    "batsmen": [
      { "name": "Rohit Sharma", "status": "not_out", "runs": 56, "ballsFaced": 38, "fours": 7, "sixes": 2, "strikeRate": 147.37 },
      { "name": "Hardik Pandya", "status": "not_out", "runs": 34, "ballsFaced": 24, "fours": 4, "sixes": 1, "strikeRate": 141.67 }
    ],
    "bowlers": [
      { "name": "Deepak Chahar", "overs": 4, "maidens": 0, "runsConceded": 42, "wickets": 1, "economy": 10.50 },
      { "name": "Ravindra Jadeja", "overs": 4, "maidens": 0, "runsConceded": 38, "wickets": 1, "economy": 9.50 }
    ]
  }'),
  ('not_started', 'IPL 2025', 'Royal Challengers Bengaluru', 'Kolkata Knight Riders', 'M. Chinnaswamy Stadium, Bengaluru', NOW() + INTERVAL '4 hours', NULL, NULL),
  ('completed', 'IPL 2025', 'Sunrisers Hyderabad', 'Rajasthan Royals', 'Rajiv Gandhi International Stadium, Hyderabad', NOW() - INTERVAL '6 hours', '2nd', '{
    "overs": 20,
    "balls": 0,
    "score": 189,
    "wickets": 5,
    "extras": { "wides": 1, "noBalls": 0, "byes": 3, "legByes": 0, "penaltyRuns": 0 },
    "batsmen": [
      { "name": "Heinrich Klaasen", "status": "not_out", "runs": 74, "ballsFaced": 45, "fours": 6, "sixes": 3, "strikeRate": 164.44 },
      { "name": "Abhishek Sharma", "status": "out", "runs": 48, "ballsFaced": 32, "fours": 5, "sixes": 2, "strikeRate": 150.00 }
    ],
    "bowlers": [
      { "name": "Sandeep Sharma", "overs": 4, "maidens": 0, "runsConceded": 39, "wickets": 2, "economy": 9.75 },
      { "name": "Trent Boult", "overs": 4, "maidens": 0, "runsConceded": 45, "wickets": 1, "economy": 11.25 }
    ],
    "winner": "Sunrisers Hyderabad",
    "man_of_the_match": "Heinrich Klaasen"
  }');

-- Insert sample commentary
INSERT INTO commentary (match_id, speaker, text, type)
SELECT id, 'commentator', 'Rohit Sharma takes a single to fine leg! Good running between the wickets.', 'commentary' FROM matches WHERE team1 = 'Mumbai Indians' AND team2 = 'Chennai Super Kings' LIMIT 1;

INSERT INTO commentary (match_id, speaker, text, type)
SELECT id, 'commentator', 'Chahar bowls a good length delivery, Pandya defends it back to the bowler.', 'commentary' FROM matches WHERE team1 = 'Mumbai Indians' AND team2 = 'Chennai Super Kings' LIMIT 1;
