const FAMILY = window.FAMILY || { people: [], photos: [], quotes: [] };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/* ---------- Люди ---------- */
function renderPeople() {
  const grid = document.getElementById('people-grid');
  grid.innerHTML = '';

  FAMILY.people.forEach((person) => {
    const card = el('a', 'person');
    card.href = `person.html?id=${encodeURIComponent(person.id)}`;

    const photoBox = el('div', 'person__photo');
    if (person.photo) {
      const img = el('img');
      img.src = person.photo;
      img.alt = person.name;
      img.loading = 'lazy';
      img.onerror = () => { photoBox.classList.add('person__photo--empty'); img.remove(); };
      photoBox.append(img);
    } else {
      photoBox.classList.add('person__photo--empty');
    }
    photoBox.append(el('span', 'person__initial', person.name.slice(0, 1)));

    card.append(photoBox, el('p', 'person__name', person.name));
    grid.append(card);
  });
}

/* ---------- Хронология ---------- */
function renderTimeline() {
  const range = document.getElementById('timeline-range');
  const yearOut = document.getElementById('timeline-year');
  const photo = document.getElementById('timeline-photo');
  const caption = document.getElementById('timeline-caption');
  const empty = document.getElementById('timeline-empty');

  if (!FAMILY.photos.length) {
    empty.hidden = false;
    return;
  }

  const years = FAMILY.photos.map((p) => Number(p.year)).filter(Boolean);
  range.min = String(Math.min(...years));
  range.max = String(Math.max(...years));
  range.value = range.max;

  const paint = () => {
    const year = Number(range.value);
    yearOut.textContent = String(year);
    const match = FAMILY.photos
      .filter((p) => Number(p.year) <= year)
      .sort((a, b) => Number(b.year) - Number(a.year))[0];
    if (!match) {
      photo.hidden = true;
      caption.textContent = 'Раньше этого года фотографий пока нет.';
      return;
    }
    photo.hidden = false;
    photo.src = match.src;
    photo.alt = match.caption || '';
    caption.textContent = `${match.year}${match.caption ? ' — ' + match.caption : ''}`;
  };

  range.addEventListener('input', paint);
  paint();
}

/* ---------- Архив ---------- */
function renderArchive() {
  const grid = document.getElementById('archive-grid');
  grid.innerHTML = '';

  if (!FAMILY.photos.length) {
    grid.append(el('p', 'archive__empty', 'Пока пусто. Фотографии появятся здесь, когда ты добавишь их в data.js'));
    return;
  }

  FAMILY.photos.forEach((item) => {
    const button = el('button', 'archive__item');
    button.type = 'button';
    const img = el('img');
    img.src = item.src;
    img.alt = item.caption || '';
    img.loading = 'lazy';
    button.append(img);
    if (item.caption) button.append(el('span', 'archive__caption', `${item.year} — ${item.caption}`));
    button.addEventListener('click', () => openModal(item));
    grid.append(button);
  });
}

/* ---------- Модальное окно ---------- */
function openModal(item) {
  const modal = document.getElementById('modal');
  const img = document.getElementById('modal-img');
  const caption = document.getElementById('modal-caption');
  img.src = item.src;
  img.alt = item.caption || '';
  caption.textContent = item.caption
    ? `${item.year} — ${item.caption}`
    : String(item.year || '');
  modal.hidden = false;
  document.body.classList.add('no-scroll');
}

function closeModal() {
  document.getElementById('modal').hidden = true;
  document.body.classList.remove('no-scroll');
}

/* ---------- Слайд-шоу ---------- */
const show = {
  index: 0,
  timer: null,
  playing: false,
  shuffle: false,
  order: [],
};

function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showList() {
  const byYear = [...FAMILY.photos].sort((a, b) => Number(a.year || 0) - Number(b.year || 0));
  if (!show.shuffle) return byYear;
  if (show.order.length !== byYear.length) {
    show.order = shuffled(byYear);
  }
  return show.order;
}

function buildOrder() {
  const byYear = [...FAMILY.photos].sort((a, b) => Number(a.year || 0) - Number(b.year || 0));
  show.order = show.shuffle ? shuffled(byYear) : byYear;
  show.index = 0;
}

function paintSlide() {
  const list = showList();
  const img = document.getElementById('show-img');
  const caption = document.getElementById('show-caption');
  const counter = document.getElementById('show-counter');
  const progress = document.getElementById('show-progress');

  if (!list.length) {
    counter.textContent = '0 / 0';
    return;
  }

  if (show.index >= list.length) show.index = list.length - 1;
  if (show.index < 0) show.index = 0;

  const item = list[show.index];
  img.src = item.src;
  img.alt = item.caption || '';
  caption.textContent = item.caption
    ? `${item.year} — ${item.caption}`
    : String(item.year || '');
  counter.textContent = `${show.index + 1} / ${list.length}`;
  progress.max = String(list.length - 1);
  progress.value = String(show.index);
}

function showStep(delta) {
  const list = showList();
  if (!list.length) return;
  show.index = (show.index + delta + list.length) % list.length;
  paintSlide();
}

function showStart() {
  const list = showList();
  if (!list.length) return;
  show.playing = true;
  document.getElementById('show-toggle').textContent = 'Пауза';
  const speed = Number(document.getElementById('show-speed').value) || 4000;
  clearInterval(show.timer);
  show.timer = setInterval(() => {
    const items = showList();
    if (show.index >= items.length - 1) {
      showStop();
      return;
    }
    showStep(1);
  }, speed);
}

function showStop() {
  show.playing = false;
  clearInterval(show.timer);
  show.timer = null;
  document.getElementById('show-toggle').textContent = 'Смотреть';
}

function initSlideshow() {
  const list = showList();
  const empty = document.getElementById('show-empty');
  const toggle = document.getElementById('show-toggle');
  const progress = document.getElementById('show-progress');
  const speed = document.getElementById('show-speed');

  if (!list.length) {
    empty.hidden = false;
    toggle.disabled = true;
    return;
  }

  empty.hidden = true;
  paintSlide();

  toggle.addEventListener('click', () => {
    if (show.playing) showStop();
    else showStart();
  });

  progress.addEventListener('input', () => {
    showStop();
    show.index = Number(progress.value);
    paintSlide();
  });

  document.getElementById('show-prev').addEventListener('click', () => {
    showStop();
    showStep(-1);
  });

  document.getElementById('show-next').addEventListener('click', () => {
    showStop();
    showStep(1);
  });

  const shuffleBtn = document.getElementById('show-shuffle');
  shuffleBtn.addEventListener('click', () => {
    showStop();
    show.shuffle = !show.shuffle;
    shuffleBtn.setAttribute('aria-pressed', String(show.shuffle));
    shuffleBtn.classList.toggle('show__btn--on', show.shuffle);
    buildOrder();
    paintSlide();
  });

  speed.addEventListener('change', () => {
    if (show.playing) showStart();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') showStep(1);
    if (event.key === 'ArrowLeft') showStep(-1);
    if (event.key === ' ') {
      const active = document.activeElement;
      if (active && ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(active.tagName)) return;
      event.preventDefault();
      if (show.playing) showStop();
      else showStart();
    }
  });
}

/* ---------- Старт ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderPeople();
  renderTimeline();
  renderArchive();
  initSlideshow();

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal').addEventListener('click', (event) => {
    if (event.target.id === 'modal') closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });
});
