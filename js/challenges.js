
import { data } from './storage.js';
import { escapeHTML } from './characters.js';

export const challengeTypes = [
  {
    id: 'physical',
    name: 'Desafío físico',
    description: 'Pruebas de fuerza, resistencia y agilidad.'
  },
  {
    id: 'mental',
    name: 'Desafío mental',
    description: 'Acertijos, memoria, lógica e inteligencia.'
  },
  {
    id: 'creative',
    name: 'Desafío creativo',
    description: 'Interpretación, diseño, arte e imaginación.'
  },
  {
    id: 'social',
    name: 'Desafío social',
    description: 'Cooperación, persuasión y trabajo en equipo.'
  },
  {
    id: 'survival',
    name: 'Supervivencia',
    description: 'Orientación, naturaleza y recursos limitados.'
  },
  {
    id: 'mixed',
    name: 'Desafío combinado',
    description: 'Una mezcla de varias habilidades.'
  }
];

export function createChallenge(seasonId, challenge) {
  const season = data.seasons.find(s => s.id === seasonId);
  if (!season) return false;

  if (!Array.isArray(season.challenges)) {
    season.challenges = [];
  }

  season.challenges.push({
    id: 'ch' + Date.now().toString(36),
    title: challenge.title || 'Nuevo desafío',
    type: challenge.type || 'mixed',
    description: challenge.description || '',
    status: 'pending'
  });

  return true;
}

export function getSeasonChallenges(seasonId) {
  const season = data.seasons.find(s => s.id === seasonId);
  return season?.challenges || [];
}

export function describeChallenge(challenge) {
  const type = challengeTypes.find(t => t.id === challenge.type);

  return {
    title: escapeHTML(challenge.title),
    type: type?.name || 'Desafío combinado',
    description: escapeHTML(challenge.description)
  };
}
