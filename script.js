const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const storagePrefix = 'webstart-';

const savedTheme = localStorage.getItem(`${storagePrefix}theme`);
if (savedTheme) root.dataset.theme = savedTheme;
themeToggle.textContent = root.dataset.theme === 'dark' ? '☀' : '☾';
themeToggle.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = theme;
  localStorage.setItem(`${storagePrefix}theme`, theme);
  themeToggle.textContent = theme === 'dark' ? '☀' : '☾';
});

document.querySelectorAll('.copy-button').forEach(button => {
  button.addEventListener('click', async () => {
    const code = button.closest('.code-block').querySelector('code').innerText;
    await navigator.clipboard.writeText(code);
    button.textContent = 'Copied!';
    setTimeout(() => button.textContent = 'Copy', 1400);
  });
});

const completed = new Set(JSON.parse(localStorage.getItem(`${storagePrefix}progress`) || '[]'));
const completeButtons = [...document.querySelectorAll('.complete-button')];
function updateProgress() {
  document.getElementById('progressText').textContent = `${completed.size} / ${completeButtons.length}`;
  document.getElementById('progressBar').style.width = `${completed.size / completeButtons.length * 100}%`;
  completeButtons.forEach(button => {
    const done = completed.has(Number(button.dataset.lesson));
    button.classList.toggle('completed', done);
    button.textContent = done ? '✓ Lesson complete' : '✓ Mark lesson complete';
  });
  localStorage.setItem(`${storagePrefix}progress`, JSON.stringify([...completed]));
}
completeButtons.forEach(button => button.addEventListener('click', () => {
  const lesson = Number(button.dataset.lesson);
  completed.has(lesson) ? completed.delete(lesson) : completed.add(lesson);
  updateProgress();
}));
updateProgress();

const solutionToggle = document.getElementById('solutionToggle');
solutionToggle.addEventListener('click', () => {
  const solution = document.getElementById('solution');
  const open = solution.classList.toggle('open');
  solutionToggle.innerHTML = `${open ? 'Hide' : 'Show'} build plan <span>${open ? '↑' : '↓'}</span>`;
});

const lessons = [...document.querySelectorAll('.lesson')];
const sideLinks = [...document.querySelectorAll('.docs-sidebar nav a')];
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) sideLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
  });
}, { rootMargin: '-20% 0px -68% 0px' });
lessons.forEach(lesson => observer.observe(lesson));

const sidebar = document.getElementById('docsSidebar');
document.getElementById('menuToggle').addEventListener('click', () => sidebar.classList.toggle('open'));
sideLinks.forEach(link => link.addEventListener('click', () => sidebar.classList.remove('open')));

const searchModal = document.getElementById('searchModal');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
function openSearch() { searchModal.classList.add('open'); requestAnimationFrame(() => searchInput.focus()); }
function closeSearch() { searchModal.classList.remove('open'); searchInput.value = ''; }
document.getElementById('searchTrigger').addEventListener('click', openSearch);
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); }
  if (event.key === 'Escape') closeSearch();
});
searchModal.addEventListener('click', event => { if (event.target === searchModal) closeSearch(); });
searchInput.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) { searchResults.innerHTML = '<p>Try “Flexbox”, “forms”, “DOM”, or “fetch”.</p>'; return; }
  const matches = lessons.filter(lesson => `${lesson.dataset.title} ${lesson.textContent}`.toLowerCase().includes(query));
  searchResults.innerHTML = matches.length ? matches.map(lesson => {
    const title = lesson.querySelector('h2').textContent;
    const meta = lesson.querySelector('.lesson-meta span').textContent;
    return `<a class="search-result" href="#${lesson.id}"><strong>${title}</strong><span>${meta}</span></a>`;
  }).join('') : '<p>No lesson found. Try a broader term.</p>';
  searchResults.querySelectorAll('a').forEach(link => link.addEventListener('click', closeSearch));
});

const dailyQuestions = [
  { track: 'HTML', level: 'Beginner', question: 'Which element contains the primary content unique to a page?', options: ['<body>', '<main>', '<section>', '<article>'], answer: 1, explain: '<main> identifies the page’s dominant, unique content.' },
  { track: 'HTML', level: 'Beginner', question: 'Which attribute connects a label to a form input?', options: ['name', 'for', 'target', 'value'], answer: 1, explain: 'The label’s for value matches the input’s id.' },
  { track: 'HTML', level: 'Beginner', question: 'What should meaningful image alt text describe?', options: ['The filename', 'The image’s purpose in context', 'Every visible detail', 'The image dimensions'], answer: 1, explain: 'Alternative text should communicate the information or purpose the image provides.' },
  { track: 'HTML', level: 'Intermediate', question: 'Which element represents self-contained content that could stand alone?', options: ['<div>', '<article>', '<span>', '<main>'], answer: 1, explain: '<article> is intended for independently distributable or reusable content.' },
  { track: 'HTML', level: 'Intermediate', question: 'Which input type gives built-in email-format validation?', options: ['text', 'mail', 'email', 'validate'], answer: 2, explain: 'type="email" provides appropriate semantics, keyboard hints, and basic validation.' },
  { track: 'HTML', level: 'Intermediate', question: 'Where should a page description meta tag appear?', options: ['At the end of body', 'Inside head', 'Inside main', 'In the stylesheet'], answer: 1, explain: 'Document metadata belongs inside the <head> element.' },
  { track: 'CSS', level: 'Beginner', question: 'Which property adds space inside an element’s border?', options: ['margin', 'gap', 'padding', 'outline'], answer: 2, explain: 'Padding sits between content and border; margin sits outside the border.' },
  { track: 'CSS', level: 'Beginner', question: 'Which selector targets an element with class="card"?', options: ['#card', '.card', 'card', '*card'], answer: 1, explain: 'A period introduces a class selector.' },
  { track: 'CSS', level: 'Intermediate', question: 'Which layout system is primarily one-dimensional?', options: ['Grid', 'Flexbox', 'Float', 'Table'], answer: 1, explain: 'Flexbox lays items out along one main axis, either row or column.' },
  { track: 'CSS', level: 'Intermediate', question: 'What does 1fr mean in a Grid track?', options: ['One fixed pixel', 'One fraction of available space', 'One font unit', 'One full row'], answer: 1, explain: 'fr divides the available space into flexible fractions.' },
  { track: 'CSS', level: 'Intermediate', question: 'Which function creates fluid values with minimum and maximum limits?', options: ['calc()', 'var()', 'clamp()', 'minmax()'], answer: 2, explain: 'clamp(min, preferred, max) keeps a fluid value within boundaries.' },
  { track: 'CSS', level: 'Advanced', question: 'Which media feature respects reduced-animation preferences?', options: ['prefers-color-scheme', 'prefers-reduced-motion', 'reduced-animation', 'motion-safe'], answer: 1, explain: 'prefers-reduced-motion lets styles minimize non-essential movement.' },
  { track: 'CSS', level: 'Advanced', question: 'Which pseudo-class selects an element when it contains a matching descendant?', options: [':is()', ':where()', ':not()', ':has()'], answer: 3, explain: ':has() is the relational pseudo-class often described as a parent selector.' },
  { track: 'JavaScript', level: 'Beginner', question: 'Which declaration should you prefer when a binding will not be reassigned?', options: ['var', 'let', 'const', 'static'], answer: 2, explain: 'const prevents reassignment and communicates intent clearly.' },
  { track: 'JavaScript', level: 'Beginner', question: 'Which operator checks both value and type equality?', options: ['=', '==', '===', '=>'], answer: 2, explain: 'Strict equality (===) compares without type coercion.' },
  { track: 'JavaScript', level: 'Beginner', question: 'Which array method creates a transformed array?', options: ['forEach', 'map', 'find', 'some'], answer: 1, explain: 'map returns a new array containing one transformed value per input item.' },
  { track: 'JavaScript', level: 'Intermediate', question: 'Which method selects the first matching DOM element?', options: ['findElement', 'getNode', 'querySelector', 'select'], answer: 2, explain: 'document.querySelector accepts any CSS selector and returns the first match.' },
  { track: 'JavaScript', level: 'Intermediate', question: 'What prevents a form from performing its default submission?', options: ['event.stop()', 'event.preventDefault()', 'form.cancel()', 'return false always'], answer: 1, explain: 'preventDefault stops the browser’s default action for the event.' },
  { track: 'JavaScript', level: 'Intermediate', question: 'What does an async function always return?', options: ['A Promise', 'A callback', 'undefined', 'A Worker'], answer: 0, explain: 'An async function wraps its result or thrown error in a Promise.' },
  { track: 'JavaScript', level: 'Intermediate', question: 'Which method parses a JSON string into a JavaScript value?', options: ['JSON.read', 'JSON.parse', 'JSON.stringify', 'JSON.decode'], answer: 1, explain: 'JSON.parse converts valid JSON text into JavaScript data.' },
  { track: 'JavaScript', level: 'Advanced', question: 'What is event delegation?', options: ['Copying an event', 'Listening on an ancestor for descendant events', 'Running events in a Worker', 'Removing listeners'], answer: 1, explain: 'Delegation relies on event bubbling so one ancestor listener can handle many children.' },
  { track: 'JavaScript', level: 'Advanced', question: 'Which browser storage survives normal browser restarts?', options: ['A local variable', 'sessionStorage', 'localStorage', 'The DOM'], answer: 2, explain: 'localStorage persists until explicitly cleared, unlike sessionStorage.' },
  { track: 'JavaScript', level: 'Advanced', question: 'Which keyword imports a named export?', options: ['include', 'require only', 'import', 'using'], answer: 2, explain: 'ES modules use import and export syntax.' },
  { track: 'Web', level: 'Advanced', question: 'What should you optimize before measuring performance?', options: ['Everything', 'Only animations', 'Nothing—measure first', 'All loops'], answer: 2, explain: 'Measure with browser developer tools first so you solve a real bottleneck.' }
];

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function dayNumber(date = new Date()) { return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000); }

const todayKey = localDateKey();
const question = dailyQuestions[((dayNumber() * 9301 + 49297) % 233280) % dailyQuestions.length];
const answers = JSON.parse(localStorage.getItem(`${storagePrefix}daily-answers`) || '{}');
const dailyOptions = document.getElementById('dailyOptions');
const dailyFeedback = document.getElementById('dailyFeedback');
document.getElementById('dailyTitle').textContent = `${question.track} · ${question.level}`;
document.getElementById('dailyPrompt').textContent = question.question;
dailyOptions.innerHTML = question.options.map((option, index) => `<button data-index="${index}"><span>${String.fromCharCode(65 + index)}</span>${option.replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</button>`).join('');

function calculateStreak() {
  let count = 0;
  const date = new Date();
  while (answers[localDateKey(date)]?.correct) { count++; date.setDate(date.getDate() - 1); }
  return count;
}
function showDailyResult(chosen) {
  const correct = chosen === question.answer;
  dailyOptions.querySelectorAll('button').forEach((button, index) => {
    button.disabled = true;
    if (index === question.answer) button.classList.add('correct');
    else if (index === chosen) button.classList.add('wrong');
  });
  dailyFeedback.textContent = `${correct ? 'Correct!' : 'Not quite.'} ${question.explain}`;
  dailyFeedback.className = `daily-feedback ${correct ? 'success' : 'failure'}`;
}
if (answers[todayKey]) showDailyResult(answers[todayKey].chosen);
document.getElementById('streakCount').textContent = calculateStreak();
dailyOptions.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
  if (answers[todayKey]) return;
  const chosen = Number(button.dataset.index);
  answers[todayKey] = { chosen, correct: chosen === question.answer };
  localStorage.setItem(`${storagePrefix}daily-answers`, JSON.stringify(answers));
  showDailyResult(chosen);
  document.getElementById('streakCount').textContent = calculateStreak();
}));

document.querySelectorAll('.hint-toggle').forEach(button => button.addEventListener('click', () => {
  const open = button.nextElementSibling.classList.toggle('open');
  button.textContent = open ? 'Hide hint' : 'Show hint';
}));
document.querySelectorAll('.homework-filters button').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.homework-filters button').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.filter;
  document.querySelectorAll('.homework-card').forEach(card => card.hidden = filter !== 'all' && card.dataset.level !== filter);
}));
