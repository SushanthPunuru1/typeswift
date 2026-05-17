const PASSAGES = {
  easy: [
    "The sun sets slowly behind the hills as the sky turns shades of pink and orange. Birds fly home to their nests and the day comes to a peaceful end.",
    "A dog ran across the green field chasing a ball. It jumped high and caught it in the air then brought it back to its owner with a wagging tail.",
    "She made a cup of tea and sat by the window. Outside, the rain fell softly on the leaves and made a gentle sound that helped her relax and think.",
    "The old library had tall shelves full of books. A young boy walked in and picked one from the shelf. He sat in a chair by the window and began to read.",
    "Cooking a meal for the family is a good way to show love. The smell of fresh bread fills the house and brings everyone to the table with a smile."
  ],
  medium: [
    "Technology has transformed the way we communicate and share information. Social media platforms connect millions of people across the globe, enabling ideas to spread faster than ever before in human history.",
    "The Amazon rainforest plays a critical role in regulating Earth's climate by absorbing carbon dioxide and releasing oxygen. Deforestation threatens this balance and accelerates global warming at an alarming rate.",
    "Learning a new language opens doors to different cultures and perspectives. It requires consistent practice, patience, and a willingness to make mistakes along the journey toward fluency and understanding.",
    "Architects must balance aesthetic vision with structural integrity and practical functionality. A great building not only looks beautiful but also serves the needs of its occupants efficiently for decades to come.",
    "The study of psychology helps us understand the complex forces that shape human behavior, emotions, and mental processes. Insights from this field influence education, therapy, marketing, and public policy worldwide."
  ],
  hard: [
    "Quantum entanglement, a phenomenon Einstein famously called 'spooky action at a distance,' suggests that particles can instantaneously influence each other regardless of the physical distance separating them, challenging classical notions of locality.",
    "The epistemological foundations of scientific inquiry rest upon the principle of falsifiability, articulated by Karl Popper, which posits that a hypothesis must be inherently disprovable through empirical observation to qualify as genuinely scientific.",
    "Nietzsche's concept of the Übermensch represents an aspirational model of humanity that transcends conventional morality, embracing self-creation and the affirmation of life in spite of suffering, nihilism, and existential uncertainty.",
    "Cryptographic hash functions exhibit properties of determinism, preimage resistance, and avalanche effect, making them indispensable in blockchain architectures, digital signatures, and secure data integrity verification protocols.",
    "The disambiguation of polysemous lexical items within natural language processing pipelines requires sophisticated contextual embedding models capable of resolving semantic ambiguity across heterogeneous syntactic environments."
  ]
};

const DURATION = 60;

let difficulty = 'easy';
let currentPassage = '';
let currentPassageIndex = -1;
let charSpans = [];
let typed = '';
let timerInterval = null;
let timeLeft = DURATION;
let started = false;
let finished = false;
let totalErrors = 0;
let errorSet = new Set();

const timerDisplay = document.getElementById('timerDisplay');
const wpmDisplay = document.getElementById('wpmDisplay');
const accDisplay = document.getElementById('accDisplay');
const errDisplay = document.getElementById('errDisplay');
const passageText = document.getElementById('passageText');
const hiddenInput = document.getElementById('hiddenInput');
const passageWrap = document.getElementById('passageWrap');
const testArea = document.getElementById('testArea');
const resultsScreen = document.getElementById('resultsScreen');
const clickHint = document.getElementById('clickHint');
const rWpm = document.getElementById('rWpm');
const rAcc = document.getElementById('rAcc');
const rErr = document.getElementById('rErr');

function pickPassage(forceNew = false) {
  const pool = PASSAGES[difficulty];
  let idx = currentPassageIndex;
  if (forceNew || pool.length > 1) {
    do { idx = Math.floor(Math.random() * pool.length); } while (idx === currentPassageIndex && pool.length > 1);
  }
  currentPassageIndex = idx;
  return pool[idx];
}

function buildPassage(text) {
  currentPassage = text;
  passageText.innerHTML = '';
  charSpans = [];
  for (let i = 0; i < text.length; i++) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = text[i] === ' ' ? ' ' : text[i];
    if (i === 0) span.classList.add('cursor');
    passageText.appendChild(span);
    charSpans.push(span);
  }
}

function resetState() {
  clearInterval(timerInterval);
  timerInterval = null;
  typed = '';
  timeLeft = DURATION;
  started = false;
  finished = false;
  totalErrors = 0;
  errorSet = new Set();
  hiddenInput.value = '';
  timerDisplay.textContent = DURATION;
  timerDisplay.className = 'stat-value timer-value';
  wpmDisplay.textContent = '0';
  accDisplay.textContent = '100';
  errDisplay.textContent = '0';
  testArea.style.display = '';
  resultsScreen.classList.remove('show');
  clickHint.textContent = 'Click passage or start typing to begin';
}

function initTest(newPassage = false) {
  resetState();
  const text = pickPassage(newPassage);
  buildPassage(text);
  hiddenInput.focus();
}

function startTimer() {
  started = true;
  clickHint.textContent = '';
  timerInterval = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft;
    if (timeLeft <= 10) timerDisplay.className = 'stat-value timer-value danger';
    else if (timeLeft <= 20) timerDisplay.className = 'stat-value timer-value warn';
    updateStats();
    if (timeLeft <= 0) endTest();
  }, 1000);
}

function updateStats() {
  const elapsed = DURATION - timeLeft;
  const minutes = elapsed / 60;
  const wordsTyped = typed.trim().split(/\s+/).filter(w => w).length;
  const wpm = minutes > 0 ? Math.round(wordsTyped / minutes) : 0;

  const totalTyped = typed.length;
  const correct = totalTyped - totalErrors;
  const acc = totalTyped > 0 ? Math.max(0, Math.round((correct / totalTyped) * 100)) : 100;

  wpmDisplay.textContent = wpm;
  accDisplay.textContent = acc;
  errDisplay.textContent = totalErrors;
}

function renderChars() {
  for (let i = 0; i < charSpans.length; i++) {
    const span = charSpans[i];
    span.className = 'char';
    if (i < typed.length) {
      if (typed[i] === currentPassage[i]) {
        span.classList.add('correct');
      } else {
        span.classList.add('error');
      }
    }
    if (i === typed.length) span.classList.add('cursor');
  }
}

function endTest() {
  clearInterval(timerInterval);
  finished = true;
  hiddenInput.blur();

  const elapsed = DURATION - timeLeft || 1;
  const minutes = elapsed / 60;
  const wordsTyped = typed.trim().split(/\s+/).filter(w => w).length;
  const wpm = Math.round(wordsTyped / minutes);
  const totalTyped = typed.length;
  const correct = totalTyped - totalErrors;
  const acc = totalTyped > 0 ? Math.max(0, Math.round((correct / totalTyped) * 100)) : 100;

  rWpm.textContent = wpm;
  rAcc.textContent = acc;
  rErr.textContent = totalErrors;

  testArea.style.display = 'none';
  resultsScreen.classList.add('show');
}

hiddenInput.addEventListener('input', () => {
  if (finished) return;

  const val = hiddenInput.value;

  if (!started && val.length > 0) startTimer();

  const newLen = val.length;
  const oldLen = typed.length;

  if (newLen > oldLen) {
    const pos = newLen - 1;
    if (val[pos] !== currentPassage[pos]) {
      if (!errorSet.has(pos)) {
        errorSet.add(pos);
        totalErrors++;
      }
    }
  }

  typed = val;
  renderChars();
  updateStats();

  if (typed.length >= currentPassage.length) endTest();
});

hiddenInput.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') e.preventDefault();
});

passageWrap.addEventListener('click', () => { hiddenInput.focus(); });
passageWrap.addEventListener('focus', () => { hiddenInput.focus(); });

document.addEventListener('keydown', (e) => {
  if (!finished && e.target !== hiddenInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
    hiddenInput.focus();
  }
});

document.getElementById('diffBar').addEventListener('click', (e) => {
  const btn = e.target.closest('.diff-btn');
  if (!btn) return;
  document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  difficulty = btn.dataset.diff;
  currentPassageIndex = -1;
  initTest(true);
});

document.getElementById('retryBtn').addEventListener('click', () => {
  const saveIndex = currentPassageIndex;
  resetState();
  buildPassage(PASSAGES[difficulty][saveIndex]);
  hiddenInput.focus();
});

document.getElementById('newPassageBtn').addEventListener('click', () => initTest(true));

initTest(true);
