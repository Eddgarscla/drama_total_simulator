
import { data, saveData } from './storage.js';
import { uid, escapeHTML } from './characters.js';

const $ = id => document.getElementById(id);

let chosenFormat = 'Isla del Drama';
let selectedCharacterIds = new Set();

export function chooseFormat(button) {
  document.querySelectorAll('.format').forEach(element => {
    element.classList.remove('selected');
  });

  button.classList.add('selected');
  chosenFormat = button.dataset.format;

  if (chosenFormat !== 'Personalizado') {
    $('challengeSource').value = chosenFormat;

    if (chosenFormat === 'Isla del Drama') {
      $('ceremony').value = 'Malvaviscos y muelle de la vergüenza';
    }

    if (chosenFormat === 'Luz, Drama, Acción') {
      $('ceremony').value = 'Trofeo de eliminación';
    }

    if (chosenFormat === 'Gira Mundial') {
      $('ceremony').value = 'Alfombra de eliminación';
    }
  }
}

export function renderPicks() {
  const box = $('seasonPicks');
  const query = $('characterSearch').value.trim().toLowerCase();

  box.innerHTML = '';

  // Mostrar solamente personajes que coincidan con la búsqueda.
  if (!query) {
    renderSelected();
    return;
  }

  const results = data.characters.filter(character =>
    character.name.toLowerCase().includes(query)
  );

  results.forEach(character => {
    const label = document.createElement('label');
    label.className = 'pick';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = character.id;
    checkbox.checked = selectedCharacterIds.has(character.id);

    checkbox.onchange = () => {
      if (checkbox.checked) {
        selectedCharacterIds.add(character.id);
      } else {
        selectedCharacterIds.delete(character.id);
      }

      updateSelectedCount();
      renderSelected();
    };

    label.append(checkbox, document.createTextNode(' ' + character.name));
    box.append(label);
  });

  if (!results.length) {
    box.innerHTML = '<span class="note">No se encontraron personajes.</span>';
  }

  updateSelectedCount();
}

function renderSelected() {
  let selected = $('selectedCharacters');

  if (!selected) {
    selected = document.createElement('div');
    selected.id = 'selectedCharacters';
    selected.className = 'picklist';
    $('seasonPicks').after(selected);
  }

  selected.innerHTML = '';

  data.characters
    .filter(character => selectedCharacterIds.has(character.id))
    .forEach(character => {
      const item = document.createElement('div');
      item.className = 'pick';
      item.textContent = character.name;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.onclick = () => {
        selectedCharacterIds.delete(character.id);
        renderPicks();
      };

      item.append(remove);
      selected.append(item);
    });

  updateSelectedCount();
}

function updateSelectedCount() {
  $('selectedCount').textContent =
    selectedCharacterIds.size + ' seleccionados';
}

export function selectAllCharacters() {
  data.characters.forEach(character => {
    selectedCharacterIds.add(character.id);
  });

  renderPicks();
}

export function renderSeasons() {
  const box = $('seasonList');
  box.innerHTML = '';

  if (!data.seasons.length) {
    box.innerHTML = '<div class="empty">Todavía no has creado temporadas.</div>';
  }

  data.seasons.forEach(season => {
    const card = document.createElement('div');
    card.className = 'season-card';

    card.innerHTML =
      '<span class="pill">MI TEMPORADA</span>' +
      '<h3>' + escapeHTML(season.name) + '</h3>' +
      '<p class="note">' + (season.cast || []).length +
      ' concursantes · ' + escapeHTML(season.format || 'Formato clásico') +
      '</p><button class="btn secondary">Abrir temporada</button>';

    card.querySelector('button').onclick = () => {
      data.activeSeason = season.id;
      saveData();
      document.dispatchEvent(new CustomEvent('open-season'));
    };

    box.append(card);
  });
}

export function renderOfficial() {
  const box = $('officialList');
  box.innerHTML = '';

  [
    'Isla del Drama',
    'Luz, Drama, Acción',
    'Gira Mundial',
    'Venganza de la Isla',
    'All Stars'
  ].forEach(name => {
    const card = document.createElement('div');
    card.className = 'season-card';

    card.innerHTML =
      '<span class="pill">CAMPAÑA OFICIAL</span>' +
      '<h3>' + name + '</h3>' +
      '<p class="note">Campaña fiel a la serie · Contenido en desarrollo</p>';

    box.append(card);
  });
}

export function initSeasons() {
  $('characterSearch').oninput = renderPicks;

  document.querySelectorAll('.format').forEach(button => {
    button.onclick = () => chooseFormat(button);
  });

  $('createSeason').onclick = () => {
    const name = $('seasonName').value.trim() || 'Mi temporada';
    const cast = [...selectedCharacterIds];

    if (cast.length < 4) {
      alert('Selecciona al menos 4 personajes.');
      return;
    }

    const season = {
      id: uid(),
      name,
      cast,
      format: chosenFormat,
      challengeSource: $('challengeSource').value,
      voteSystem: $('voteSystem').value,
      voteReveal: $('voteReveal').value,
      ceremony: $('ceremony').value,
      teams: Number($('teamCount').value),
      created: new Date().toISOString()
    };

    data.seasons.push(season);

    $('seasonName').value = '';
    selectedCharacterIds.clear();

    saveData();
    renderPicks();

    alert('¡Temporada guardada! Ya puedes encontrarla en Mis temporadas.');
  };

  renderPicks();
}

