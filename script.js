/* ==================== 1. BANCO DE RECUERDOS (EMOJIS + FRASES) ==================== */
const MEMORIES_POOL = [
  { emoji: "🍫", phrase: "¡Siempre hay una dulzura sorpresa!" },
  { emoji: "🧡", phrase: "¡Calidez en cada abrazo desde el primer día!" },
  { emoji: "💛", phrase: "¡Brillando juntos en cada aventura!" },
  { emoji: "💙", phrase: "¡Paz y complicidad en cada charla!" },
  { emoji: "💜", phrase: "¡Nuestra magia especial de siempre!" },
  { emoji: "🕯️", phrase: "¡Masajes y velas aromáticas en casa!" },
  { emoji: "🍜", phrase: "¡Nuestras salidas infaltables a comer ramen!" },
  { emoji: "🍣", phrase: "¡Noche de sushi y risas compartidas!" },
  { emoji: "🥔", phrase: "¡Probando sabores bolivianos juntos!" },
  { emoji: "🥭", phrase: "¡Frutas para disfrutar al mango!" },
  { emoji: "🥘", phrase: "¡Banquete coreano inolvidable!" },
  { emoji: "🥢", phrase: "¡El desafío de dominar los palitos!" },
  { emoji: "🍤", phrase: "¡La poesía de la comida peruana!" },
  { emoji: "🍧", phrase: "¡El infalible heladito!" },
  { emoji: "🥠", phrase: "¡La adrenalina de nuestra fortuna!" },
  { emoji: "🍹", phrase: "¡Creando los más increíbles tragos!" },
  { emoji: "🍿", phrase: "¡Noches de cine en 4D!" },
  { emoji: "🥧", phrase: "¡Postres caseros recién horneados!" },
  { emoji: "🎵", phrase: "¡Baile y música en casa, en fiestas y en lo de Kike!" },
  { emoji: "🎁", phrase: "¡Regalitos que alegran los días!" },
  { emoji: "☕", phrase: "¡Ese cafecito que inició todo!" },
  { emoji: "🍷", phrase: "¡Brindando por las cosas ricas de la vida!" },
  { emoji: "🥩", phrase: "¡Carnita en su punto jugoso para disfrutar!" }
];

/* ==================== 2. DISEÑO DEL MAPA 12x16 ==================== */
// 1 = Pared verde 3D | 0 = Pasillo | 2 = Inicio | 3 = Interruptor | 4 = Compuerta/Salida
const MAP_ROWS = [
  "111111111111",
  "120001000001",
  "101101011101",
  "101000010001",
  "101001110111",
  "100001000001",
  "111101001101",
  "100003000001",
  "100011110001",
  "101000000101",
  "101100001101",
  "100001100001",
  "101101111141",
  "100000000101",
  "101111110001",
  "111111111111"
];

const BASE_MAP = MAP_ROWS.map(rowStr => rowStr.split("").map(Number));

const STRESS_TRAPS = [
  { row: 4, col: 3, emojis: ["🩺", "💢", "⚡", "🤯"], phaseOffset: 0 },
  { row: 9, col: 5, emojis: ["🤯", "🏥", "💢", "⚡"], phaseOffset: 6 }
];


/* ==================== 3. SINTETIZADOR RETRO 8-BIT (WEB AUDIO API) ==================== */
class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmInterval = null;
    this.noteIndex = 0;
    this.melody = [
      523.25, 659.25, 783.99, 1046.50, 783.99, 659.25,
      587.33, 698.46, 880.00, 1174.66, 880.00, 698.46,
      523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 523.25, 0
    ];
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playTone(freq, duration, type = "square", volume = 0.08) {
    if (this.muted || !this.ctx || freq === 0) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  startMusic() {
    this.stopMusic();
    this.noteIndex = 0;
    this.bgmInterval = setInterval(() => {
      if (!this.muted) {
        const freq = this.melody[this.noteIndex % this.melody.length];
        this.playTone(freq, 0.22, "triangle", 0.06);
        this.noteIndex++;
      }
    }, 260);
  }

  stopMusic() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  sfxCollect() {
    this.playTone(587.33, 0.08, "square", 0.1);
    setTimeout(() => this.playTone(880, 0.14, "square", 0.1), 70);
  }

  sfxSwitch() {
    this.playTone(440, 0.1, "square", 0.1);
    setTimeout(() => this.playTone(659.25, 0.1, "square", 0.1), 90);
    setTimeout(() => this.playTone(1046.5, 0.2, "square", 0.1), 180);
  }

  sfxHurt() {
    this.playTone(180, 0.15, "sawtooth", 0.12);
    setTimeout(() => this.playTone(120, 0.18, "sawtooth", 0.12), 80);
  }

  sfxWin() {
    this.stopMusic();
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.18, "square", 0.11), i * 140);
    });
  }

  sfxLose() {
    this.stopMusic();
    const notes = [392.00, 349.23, 329.63, 261.63];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.25, "sawtooth", 0.1), i * 220);
    });
  }
}

const audio = new RetroAudio();

/* ==================== 4. ESTADO DEL JUEGO Y REFERENCIAS DOM ==================== */
const titleScreen = document.getElementById("title-screen");
const gameScreen = document.getElementById("game-screen");
const gameBoard = document.getElementById("game-board");
const healthFill = document.getElementById("health-fill");
const timerDisplay = document.getElementById("timer-display");
const collectedCountEl = document.getElementById("collected-count");
const itemPhraseEl = document.getElementById("item-phrase");

const winModal = document.getElementById("win-modal");
const gameoverModal = document.getElementById("gameover-modal");
const gameoverReasonEl = document.getElementById("gameover-reason");

let state = {
  isPlaying: false,
  player: { row: 1, col: 1, dir: "down" },
  health: 100,
  timeLeft: 60,
  collected: 0,
  switchPressed: false,
  exitOpen: false,
  activeItems: [],
  trapStates: [],
  heldDir: null
};

let timers = {
  countdown: null,
  gameLoop: null,
  moveInterval: null
};

/* ==================== 5. INICIO Y RENDERIZADO ==================== */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startNewGame() {
  audio.init();
  audio.startMusic();

  state.isPlaying = true;
  state.player = { row: 1, col: 1, dir: "down" };
  state.health = 100;
  state.timeLeft = 60;
  state.collected = 0;
  state.switchPressed = false;
  state.exitOpen = false;
  state.heldDir = null;

  // 1. Escanear todos los pasillos libres (0) del mapa
  const allFreePaths = [];
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 12; c++) {
      const isStart = (r === 1 && c === 1);
      const isTrap = STRESS_TRAPS.some(t =>
        r >= t.row && r <= t.row + 1 && c >= t.col && c <= t.col + 1
      );
      if (BASE_MAP[r][c] === 0 && !isStart && !isTrap) {
        allFreePaths.push({ row: r, col: c });
      }
    }
  }

  // 2. Mezclar recuerdos y pasillos libres, y tomar 8 al azar
  const chosenMemories = shuffleArray(MEMORIES_POOL).slice(0, 8);
  const chosenSpots = shuffleArray(allFreePaths).slice(0, 8);

  state.activeItems = chosenMemories.map((mem, idx) => ({
    ...mem,
    row: chosenSpots[idx].row,
    col: chosenSpots[idx].col,
    collected: false
  }));

  healthFill.style.width = "100%";
  timerDisplay.textContent = "60";
  collectedCountEl.textContent = "0";
  itemPhraseEl.textContent = "¡Recogé los 8 recuerdos y activá el interruptor gris!";

  titleScreen.classList.remove("active");
  gameScreen.classList.add("active");
  gameScreen.classList.remove("blurred");
  winModal.classList.add("hidden");
  gameoverModal.classList.add("hidden");

  renderBoard();
  startLoops();
}


function renderBoard() {
  gameBoard.innerHTML = "";

  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 12; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = r;
      cell.dataset.col = c;

      const tile = BASE_MAP[r][c];
      if (tile === 1) cell.classList.add("wall");
      if (tile === 2) cell.classList.add("start-portal");
      if (tile === 3) {
        cell.classList.add("switch");
        if (state.switchPressed) cell.classList.add("activated");
      }
      if (tile === 4) {
        if (state.exitOpen) {
          cell.classList.add("exit-stairs");
        } else {
          cell.classList.add("gate");
        }
      }

      const item = state.activeItems.find(i => !i.collected && i.row === r && i.col === c);
      if (item) {
        const span = document.createElement("span");
        span.className = "collectible";
        span.textContent = item.emoji;
        cell.appendChild(span);
      }

      gameBoard.appendChild(cell);
    }
  }

  STRESS_TRAPS.forEach((trap, index) => {
    const trapEl = document.createElement("div");
    trapEl.className = "stress-trap safe";
    trapEl.id = "trap-" + index;
    trapEl.style.top = "calc(100% / 16 * " + trap.row + ")";
    trapEl.style.left = "calc(100% / 12 * " + trap.col + ")";

    const emojisGrid = document.createElement("div");
    emojisGrid.className = "stress-emojis";
    trap.emojis.forEach(em => {
      const s = document.createElement("span");
      s.textContent = em;
      emojisGrid.appendChild(s);
    });

    const label = document.createElement("span");
    label.className = "stress-label";
    label.textContent = "STRESS";

    trapEl.appendChild(emojisGrid);
    trapEl.appendChild(label);
    gameBoard.appendChild(trapEl);
  });

  const playerEl = document.createElement("div");
  playerEl.id = "player-panda";
  playerEl.className = "player-panda dir-" + state.player.dir;
  playerEl.innerHTML =
    '<div class="mini-panda">' +
      '<div class="mp-head">' +
        '<div class="mp-face">' +
          '<div class="mp-eye l"></div>' +
          '<div class="mp-eye r"></div>' +
          '<div class="mp-cheek l"></div>' +
          '<div class="mp-cheek r"></div>' +
        '</div>' +
      '</div>' +
      '<div class="mp-body"></div>' +
    '</div>';
  gameBoard.appendChild(playerEl);
  updatePlayerPosition();
}

function updatePlayerPosition() {
  const playerEl = document.getElementById("player-panda");
  if (!playerEl) return;
  playerEl.style.top = "calc(100% / 16 * " + state.player.row + ")";
  playerEl.style.left = "calc(100% / 12 * " + state.player.col + ")";
  playerEl.className = "player-panda dir-" + state.player.dir;
}

/* ==================== 6. MOVIMIENTO Y COLISIONES ==================== */
function movePlayer(dir) {
  if (!state.isPlaying) return;

  state.player.dir = dir;
  let nextRow = state.player.row;
  let nextCol = state.player.col;

  if (dir === "up") nextRow--;
  if (dir === "down") nextRow++;
  if (dir === "left") nextCol--;
  if (dir === "right") nextCol++;

  if (nextRow < 0 || nextRow >= 16 || nextCol < 0 || nextCol >= 12) {
    updatePlayerPosition();
    return;
  }

  const targetTile = BASE_MAP[nextRow][nextCol];

  if (targetTile === 1 || (targetTile === 4 && !state.exitOpen)) {
    updatePlayerPosition();
    return;
  }

  state.player.row = nextRow;
  state.player.col = nextCol;
  updatePlayerPosition();

  const playerEl = document.getElementById("player-panda");
  playerEl.classList.add("walking");
  setTimeout(() => playerEl && playerEl.classList.remove("walking"), 160);

  checkTileInteractions();
}

function checkTileInteractions() {
  const { row, col } = state.player;
  const tile = BASE_MAP[row][col];

  const item = state.activeItems.find(i => !i.collected && i.row === row && i.col === col);
  if (item) {
    item.collected = true;
    state.collected++;
    collectedCountEl.textContent = state.collected;
    itemPhraseEl.textContent = item.emoji + " " + item.phrase;
    audio.sfxCollect();

    const cell = gameBoard.querySelector('.cell[data-row="' + row + '"][data-col="' + col + '"]');
    if (cell) cell.innerHTML = "";

    checkExitCondition();
  }

  if (tile === 3 && !state.switchPressed) {
    state.switchPressed = true;
    audio.sfxSwitch();
    const cell = gameBoard.querySelector('.cell[data-row="' + row + '"][data-col="' + col + '"]');
    if (cell) cell.classList.add("activated");

    if (state.collected < 8) {
      itemPhraseEl.textContent = "🔘 ¡Interruptor activado! Falta juntar todos los recuerdos.";
    }
    checkExitCondition();
  }

  if (tile === 4 && state.exitOpen) {
    endGame(true);
  }
}

function checkExitCondition() {
  if (state.collected === 8 && state.switchPressed && !state.exitOpen) {
    state.exitOpen = true;
    itemPhraseEl.textContent = "↘️ ¡Escalera desbloqueada! Corré hacia la salida.";
    const gateCell = gameBoard.querySelector(".cell.gate");
    if (gateCell) {
      gateCell.classList.remove("gate");
      gateCell.classList.add("exit-stairs");
    }
  }
}

/* ==================== 7. BUCLES DE TIEMPO Y TRAMPAS ==================== */
function startLoops() {
  stopLoops();
  let tick = 0;

  timers.countdown = setInterval(() => {
    if (!state.isPlaying) return;
    state.timeLeft--;
    timerDisplay.textContent = String(state.timeLeft).padStart(2, "0");

    if (state.timeLeft <= 0) {
      endGame(false, "¡Se acabó el tiempo! Pero siempre podemos...");
    }
  }, 1000);

    timers.gameLoop = setInterval(() => {
    if (!state.isPlaying) return;
    tick++;

    STRESS_TRAPS.forEach((trap, idx) => {
      const phase = (tick + trap.phaseOffset * 2) % 18;
      let status = "safe";
      if (phase >= 6 && phase <= 7) status = "warning";
      if (phase >= 8) status = "active";

      state.trapStates[idx] = status;
      const trapEl = document.getElementById("trap-" + idx);
      if (trapEl) {
        trapEl.className = "stress-trap " + status;
      }

      if (status === "active") {
        const inRow = state.player.row >= trap.row && state.player.row <= trap.row + 1;
        const inCol = state.player.col >= trap.col && state.player.col <= trap.col + 1;

        if (inRow && inCol) {
          applyDamage(12);
        }
      }
    });
  }, 250);

}

function applyDamage(amount) {
  state.health = Math.max(0, state.health - amount);
  healthFill.style.width = state.health + "%";
  audio.sfxHurt();

  const playerEl = document.getElementById("player-panda");
  if (playerEl) {
    playerEl.classList.add("hurt");
    setTimeout(() => playerEl && playerEl.classList.remove("hurt"), 180);
  }

  if (state.health <= 0) {
    endGame(false, "¡El estrés agotó tu barra de energía!");
  }
}

function stopLoops() {
  clearInterval(timers.countdown);
  clearInterval(timers.gameLoop);
  clearInterval(timers.moveInterval);
}

function endGame(won, reason = "") {
  state.isPlaying = false;
  stopLoops();
  gameScreen.classList.add("blurred");

  if (won) {
    audio.sfxWin();
    winModal.classList.remove("hidden");
  } else {
    audio.sfxLose();
    gameoverReasonEl.textContent = reason;
    gameoverModal.classList.remove("hidden");
  }
}

/* ==================== 8. CONTROLES (TÁCTIL + TECLADO) ==================== */
document.getElementById("start-btn").addEventListener("click", startNewGame);
document.getElementById("play-again-win").addEventListener("click", startNewGame);
document.getElementById("retry-btn").addEventListener("click", startNewGame);

document.getElementById("mute-btn").addEventListener("click", (e) => {
  audio.muted = !audio.muted;
  e.target.textContent = audio.muted ? "🔇" : "🔊";
});

document.querySelectorAll(".dpad-btn").forEach(btn => {
  const dir = btn.dataset.dir;

  const startMove = (e) => {
    e.preventDefault();
    btn.classList.add("pressed");
    movePlayer(dir);
    clearInterval(timers.moveInterval);
    timers.moveInterval = setInterval(() => movePlayer(dir), 160);
  };

  const stopMove = () => {
    btn.classList.remove("pressed");
    clearInterval(timers.moveInterval);
  };

  btn.addEventListener("pointerdown", startMove);
  btn.addEventListener("pointerup", stopMove);
  btn.addEventListener("pointerleave", stopMove);
  btn.addEventListener("pointercancel", stopMove);
});

window.addEventListener("keydown", (e) => {
  if (!state.isPlaying) return;
  const keyMap = {
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right"
  };
  if (keyMap[e.key]) {
    e.preventDefault();
    movePlayer(keyMap[e.key]);
  }
});
