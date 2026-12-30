const selector = document.querySelector('#genre');
const buttons = document.querySelectorAll('.tags button');
const collectionOrder = [
  'back-to-black',
  'whos-next',
  'reality-effect',
  'confessions-ii',
  'god-does-like-ugly',
  'hamilton-10-shots',
  'november-scorpio',
  'xg-the-core',
  'the-fame',
  'twice-seoul-live',
  'europiana',
  'abbey-road-50',
  'water-the-flowers',
  'hopeless-fountain-kingdom',
  'currents',
  'hit-me-hard-and-soft',
  'born-this-way',
  'mayhem-088',
  'picture-book',
  '2001-movie-themes',
  'live-adventures',
  'goldberg-variations',
  'celebration',
  'this-years-model'
];
const collectionRank = new Map(collectionOrder.map((id, index) => [id, index]));
const albums = Array.from(document.querySelectorAll('article'), element => ({
  element,
  genres: Array.from(element.querySelectorAll('.tags button'), tag => tag.textContent)
})).sort((a, b) => (collectionRank.get(a.element.id) ?? Infinity) - (collectionRank.get(b.element.id) ?? Infinity));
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

function compareText(a, b) {
  return collator.compare(a, b);
}

function compareArtistAndTitle(a, b) {
  return compareText(a.dataset.artist, b.dataset.artist)
    || compareText(a.dataset.title, b.dataset.title)
    || compareText(a.id, b.id);
}

function compareCollection(a, b, newestFirst = false) {
  const comparison = (collectionRank.get(a.id) ?? Infinity) - (collectionRank.get(b.id) ?? Infinity);
  return newestFirst ? -comparison : comparison;
}

function sortAlbums() {
  const mode = sortSelector.value;
  const ordered = albums.map(album => album.element);
  if (mode === 'featured') {
    const score = element => Number(element.dataset.albumStreams ?? element.dataset.monthlyListeners ?? 0);
    ordered.sort((a, b) => score(b) - score(a) || compareArtistAndTitle(a, b));
  } else if (mode === 'collection-newest') {
    ordered.sort((a, b) => compareCollection(a, b, true));
  } else if (mode === 'artist') {
    ordered.sort(compareArtistAndTitle);
  } else {
    ordered.sort((a, b) => {
      const comparison = Date.parse(a.dataset.release) - Date.parse(b.dataset.release);
      return (mode === 'newest' ? -comparison : comparison) || compareArtistAndTitle(a, b);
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
