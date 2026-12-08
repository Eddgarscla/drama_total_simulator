
import { data, openDB, loadData } from './storage.js';
import { initCharacters, renderCast } from './characters.js';
import {
  initSeasons,
  renderSeasons,
  renderOfficial
} from './seasons.js';
import {
  initEpisodes,
  renderEpisode
} from './episodes.js';

const $ = id => document.getElementById(id);

function showTab(id) {
  document.querySelectorAll('.section').forEach(section => {
    section.classList.toggle('active', section.id === id);
  });

  document.querySelectorAll('nav button').forEach(button => {
    button.classList.toggle('active', button.dataset.tab === id);
  });

  if (id === 'seasons') renderSeasons();
  if (id === 'custom') renderCast();
  if (id === 'episode') renderEpisode();
}

function renderAll() {
  renderCast();
  renderSeasons();
  renderOfficial();
  renderEpisode();
}

async function startApp() {
  try {
    await openDB();
    loadData();

    initCharacters();
    initSeasons();
    initEpisodes();

    document.querySelectorAll('nav button').forEach(button => {
      button.onclick = () => showTab(button.dataset.tab);
    });

    $('selectedCount').nextElementSibling.onclick = () => {
      import('./seasons.js').then(module => {
        module.selectAllCharacters();
      });
    };

    document.addEventListener('open-season', () => {
      showTab('episode');
    });

    renderAll();
  } catch (error) {
    console.error(error);
    alert('No se pudo iniciar Drama Total Simulator. Comprueba el almacenamiento del navegador.');
  }
}

startApp();

