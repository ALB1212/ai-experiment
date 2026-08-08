import './style.css';
import { applyMove, getStatus, newBoard, type Board } from './game';

type Scores = { X: number; O: number; draw: number };

const SCORES_KEY = 'ttt.scores';

function loadScores(): Scores {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (raw) return JSON.parse(raw) as Scores;
  } catch {
    // localStorage unavailable (e.g. private browsing) — fall through
  }
  return { X: 0, O: 0, draw: 0 };
}

function saveScores(scores: Scores): void {
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
  } catch {
    // ignore write failures
  }
}

let history: Board[] = [newBoard()];
let scores = loadScores();
let scored = false;

const boardEl = document.getElementById('board') as HTMLDivElement;
const statusEl = document.getElementById('statusText') as HTMLSpanElement;
const tallyEl = document.getElementById('tally') as HTMLSpanElement;
const undoBtn = document.getElementById('undoBtn') as HTMLButtonElement;
const newGameBtn = document.getElementById('newGameBtn') as HTMLButtonElement;
const resetScoreBtn = document.getElementById(
  'resetScoreBtn',
) as HTMLButtonElement;

function currentBoard(): Board {
  return history[history.length - 1];
}

function render(): void {
  const board = currentBoard();
  const status = getStatus(board);

  if (status.kind === 'win' && !scored) {
    scores[status.winner]++;
    scored = true;
    saveScores(scores);
  }
  if (status.kind === 'draw' && !scored) {
    scores.draw++;
    scored = true;
    saveScores(scores);
  }

  boardEl.innerHTML = '';
  board.forEach((cell, i) => {
    const btn = document.createElement('button');
    btn.className = 'cell';
    if (cell === 'X') btn.classList.add('x');
    if (cell === 'O') btn.classList.add('o');
    if (status.kind === 'win' && status.line.includes(i)) {
      btn.classList.add('win');
    }
    const row = Math.floor(i / 3) + 1;
    const col = (i % 3) + 1;
    btn.setAttribute(
      'aria-label',
      `Row ${row}, column ${col}, ${cell ? cell : 'empty'}`,
    );
    btn.textContent = cell ?? '';
    btn.disabled = status.kind !== 'playing' || cell !== null;
    btn.dataset.index = String(i);
    boardEl.appendChild(btn);
  });

  if (status.kind === 'playing') {
    statusEl.innerHTML = `<b>${status.turn}</b>'s turn`;
  } else if (status.kind === 'win') {
    statusEl.innerHTML = `<b>${status.winner}</b> wins!`;
  } else {
    statusEl.textContent = 'Draw';
  }

  tallyEl.textContent = `X ${scores.X} — O ${scores.O} — Draws ${scores.draw}`;
  undoBtn.disabled = history.length <= 1;
}

boardEl.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.cell');
  if (!btn || btn.disabled) return;
  const i = Number(btn.dataset.index);
  const next = applyMove(currentBoard(), i);
  if (next !== currentBoard()) {
    history.push(next);
    render();
  }
});

newGameBtn.addEventListener('click', () => {
  history = [newBoard()];
  scored = false;
  render();
});

undoBtn.addEventListener('click', () => {
  if (history.length > 1) {
    history.pop();
    scored = false;
    render();
  }
});

resetScoreBtn.addEventListener('click', () => {
  scores = { X: 0, O: 0, draw: 0 };
  saveScores(scores);
  render();
});

// iOS gives no install prompt, so surface a one-line hint — but only on iOS,
// only when not already installed, and only if the user hasn't dismissed it.
function setupIosHint(): void {
  const hint = document.getElementById('iosHint') as HTMLParagraphElement;
  const dismissBtn = document.getElementById(
    'iosHintDismiss',
  ) as HTMLButtonElement;

  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const dismissed = localStorage.getItem('ttt.iosHintDismissed') === '1';

  if (isIos && !isStandalone && !dismissed) {
    hint.hidden = false;
  }

  dismissBtn.addEventListener('click', () => {
    hint.hidden = true;
    try {
      localStorage.setItem('ttt.iosHintDismissed', '1');
    } catch {
      // ignore
    }
  });
}

setupIosHint();
render();
