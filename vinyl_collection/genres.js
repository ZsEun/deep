const selector = document.querySelector('#genre');
const buttons = document.querySelectorAll('.tags button');
const albums = Array.from(document.querySelectorAll('article'), element => ({
  element,
  genres: Array.from(element.querySelectorAll('.tags li'), tag => tag.textContent)
}));
const genres = new Set(albums.flatMap(album => album.genres));
for (const genre of [...genres].sort()) {
  selector.add(new Option(genre, genre));
}

function filterAlbums() {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.textContent === selector.value));
  }
  for (const album of albums) {
    const hide = selector.value !== '' && !album.genres.includes(selector.value);
    if (hide && !album.element.hidden) {
      // Reset the embed so a filtered-out album cannot keep playing.
      const player = album.element.querySelector('iframe');
      player.replaceWith(player.cloneNode(false));
    }
    album.element.hidden = hide;
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    selector.value = selector.value === button.textContent ? '' : button.textContent;
    filterAlbums();
  });
}
selector.addEventListener('change', filterAlbums);
filterAlbums();
selector.closest('label').hidden = false;

const sortSelector = document.querySelector('#sort');
const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true, ignorePunctuation: true });
const collection = document.querySelector('main');

function sortAlbums() {
  const mode = sortSelector.value;
  const ordered = albums.map(album => album.element);
  if (mode === 'featured') {
    const score = element => Number(element.dataset.albumStreams ?? element.dataset.monthlyListeners ?? 0);
    ordered.sort((a, b) => score(b) - score(a));
  } else if (mode !== 'collection') {
    const byDate = mode === 'oldest' || mode === 'newest';
    const field = byDate ? 'release' : mode;
    ordered.sort((a, b) => {
      const comparison = collator.compare(a.dataset[field], b.dataset[field]);
      return mode === 'newest' ? -comparison : comparison;
    });
  }
  ordered.forEach((album, index) => {
    const current = collection.children[index];
    if (current !== album) {
      if (collection.moveBefore) collection.moveBefore(album, current);
      else collection.insertBefore(album, current);
    }
  });
}

sortSelector.addEventListener('change', sortAlbums);
sortSelector.closest('label').hidden = false;
sortAlbums();
