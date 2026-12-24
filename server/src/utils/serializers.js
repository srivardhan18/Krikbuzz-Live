function mapMatch(row) {
  if (!row) return null;
  return {
    id: row.id,
    status: row.status,
    tournament: row.tournament,
    team1: row.team1,
    team2: row.team2,
    venue: row.venue,
    startTime: row.start_time ?? row.startTime,
    currentInnings: row.current_innings ?? row.currentInnings,
    winner: row.winner,
    manOfTheMatch: row.man_of_the_match ?? row.manOfTheMatch,
    scorecard: row.scorecard,
    commentary: row.commentary || [],
  };
}

function mapCommentary(row) {
  return {
    id: row.id,
    matchId: row.match_id ?? row.matchId,
    speaker: row.speaker,
    text: row.text,
    type: row.type,
    timecode: row.timecode,
    createdAt: row.created_at ?? row.createdAt,
  };
}

function mapPrediction(row) {
  return {
    id: row.id,
    matchId: row.match_id ?? row.matchId,
    userId: row.user_id ?? row.userId,
    type: row.type,
    prediction: row.prediction,
    confidence: row.confidence,
    createdAt: row.created_at ?? row.createdAt,
  };
}

module.exports = { mapMatch, mapCommentary, mapPrediction };
