
import { data, imageGet, imagePut, imageDelete, saveData } from './storage.js';

const $ = id => document.getElementById(id);

export function uid() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function escapeHTML(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

export async function renderCast() {
  const grid = $('castGrid');
  grid.innerHTML = '';

  const query = ($('customSearch')?.value || '').toLowerCase();

  for (const character of data.characters.filter(c =>
    c.name.toLowerCase().includes(query)
  )) {
    const card = document.createElement('div');
    card.className = 'char';

    const img = document.createElement('img');
    img.className = 'portrait';
    img.alt = character.name;

    if (character.photo) {
      const blob = await imageGet(character.photo);
      if (blob) img.src = URL.createObjectURL(blob);
    } else {
      img.style.display = 'none';
    }

    const info = document.createElement('div');
    info.className = 'charinfo';
    info.innerHTML =
      '<b>' + escapeHTML(character.name) +
      '</b><small>Personaje personalizado</small>';

    const del = document.createElement('button');
    del.className = 'remove';
    del.textContent = '×';
    del.title = 'Eliminar personaje';

    del.onclick = async () => {
      if (confirm('¿Eliminar a ' + character.name + ' de tu biblioteca?')) {
        if (character.photo) await imageDelete(character.photo);

        data.characters = data.characters.filter(c => c.id !== character.id);

        data.seasons.forEach(season => {
          season.cast = (season.cast || []).filter(id => id !== character.id);
        });

        saveData();
        renderCast();
      }
    };

    card.append(img, info, del);
    grid.append(card);
  }

  $('castEmpty').style.display =
    data.characters.length ? 'none' : 'block';

  $('castCount').textContent = data.characters.length;
  $('photoCount').textContent =
    data.characters.filter(c => c.photo).length;
  $('seasonCount').textContent = data.seasons.length;
}

export function initCharacters() {
  $('addChar').onclick = async () => {
    const name = $('charName').value.trim();
    const file = $('charPhoto').files[0];

    if (!name) {
      alert('Escribe el nombre del personaje.');
      return;
    }

    if (file && !file.type.startsWith('image/')) {
      alert('Selecciona una imagen válida.');
      return;
    }

    if (file && file.size > 8 * 1024 * 1024) {
      alert('La imagen supera 8 MB. Elige una más ligera.');
      return;
    }

    const id = uid();
    let photo = null;

    if (file) {
      photo = 'img-' + id;
      await imagePut(photo, file);
    }

    data.characters.push({ id, name, photo });

    $('charName').value = '';
    $('charPhoto').value = '';

    saveData();
  
    renderCast();
  };

  $('customSearch').oninput = renderCast;
}
