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

    card.append(photoBox, el('p', 'person__name', person.name), el('p', 'person__role', person.role || ''));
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

/* ---------- Викторина ---------- */
let quizQueue = [];
let quizCurrent = null;

function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function nextQuestion() {
  const quoteNode = document.getElementById('quiz-quote');
  const optionsNode = document.getElementById('quiz-options');
  const resultNode = document.getElementById('quiz-result');
  const nextButton = document.getElementById('quiz-next');

  if (!FAMILY.quotes.length) {
    quoteNode.textContent = 'Викторина появится, когда ты добавишь цитаты в data.js';
    optionsNode.innerHTML = '';
    return;
  }

  if (!quizQueue.length) quizQueue = shuffled(FAMILY.quotes);

  quizCurrent = quizQueue.pop();
  const correct = FAMILY.people.find((p) => p.id === quizCurrent.personId);
  const wrong = shuffled(FAMILY.people.filter((p) => p.id !== quizCurrent.personId)).slice(0, 3);
  const options = shuffled([correct, ...wrong].filter(Boolean));

  quoteNode.textContent = `«${quizCurrent.text}»`;
  resultNode.textContent = '';
  nextButton.hidden = true;
  optionsNode.innerHTML = '';

  options.forEach((person) => {
    const button = el('button', 'quiz__option', person.name);
    button.type = 'button';
    button.addEventListener('click', () => {
      const isRight = person.id === quizCurrent.personId;
      button.classList.add(isRight ? 'quiz__option--right' : 'quiz__option--wrong');
      resultNode.textContent = isRight
        ? 'Точно!'
        : `Это ${correct ? correct.name : '—'}`;
      optionsNode.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      nextButton.hidden = false;
      nextButton.focus();
    });
    optionsNode.append(button);
  });
}

/* ---------- Старт ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderPeople();
  renderTimeline();
  renderArchive();
  nextQuestion();

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal').addEventListener('click', (event) => {
    if (event.target.id === 'modal') closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });
  document.getElementById('quiz-next').addEventListener('click', nextQuestion);
});
