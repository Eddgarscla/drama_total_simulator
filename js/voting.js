
import { data } from './storage.js';

export function createVoting(seasonId, episodeId, eligibleCharacters) {
  const season = data.seasons.find(s => s.id === seasonId);
  if (!season) return null;

  if (!Array.isArray(season.votings)) {
    season.votings = [];
  }

  const voting = {
    id: 'vote-' + Date.now().toString(36),
    episodeId,
    system: season.voteSystem || 'Votar para eliminar',
    reveal: season.voteReveal || 'Secretos hasta el resultado',
    eligibleCharacters: [...eligibleCharacters],
    ballots: [],
    status: 'pending',
    eliminatedCharacter: null
  };

  season.votings.push(voting);
  return voting;
}

export function castVote(voting, voterId, targetId) {
  if (!voting || voting.status !== 'pending') return false;

  if (!voting.eligibleCharacters.includes(voterId)) return false;
  if (!voting.eligibleCharacters.includes(targetId)) return false;

  // Cada concursante puede votar una sola vez.
  if (voting.ballots.some(ballot => ballot.voterId === voterId)) {
    return false;
  }

  voting.ballots.push({
    voterId,
    targetId,
    created: new Date().toISOString()
  });

  return true;
}

export function calculateVoting(voting) {
  if (!voting || !voting.ballots.length) return null;

  const counts = {};

  voting.ballots.forEach(ballot => {
    counts[ballot.targetId] = (counts[ballot.targetId] || 0) + 1;
  });

  const results = Object.entries(counts)
    .map(([characterId, votes]) => ({ characterId, votes }))
    .sort((a, b) => b.votes - a.votes);

  return {
    results,
    highestVotes: results[0].votes,
    tied: results.filter(result =>
      result.votes === results[0].votes
    )
  };
}

export function revealVoting(voting) {
  if (!voting) return null;

  const result = calculateVoting(voting);
  if (!result) return null;

  voting.status = 'revealed';

  return result;
}

export function finishVoting(voting, eliminatedCharacterId) {
  if (!voting) return false;

  voting.eliminatedCharacter = eliminatedCharacterId;
  voting.status = 'completed';

  return true;
}
