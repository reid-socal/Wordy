console.log("Wordly game starting...");

// ========== GAME STATE ==========
const gameState = {
  targetWord: "",
  guesses: [],
  currentAttempt: 0,
  maxAttempts: 6,
  status: "playing", // "playing", "won", "lost"
  wins: 0
};

let confettiTimers = [];

// ========== WORD LIST ==========
// WORDS comes from the answers list script, VALID_GUESSES from the allowed-guesses script
const WORD_LIST = WORDS;

const SONG_START = 15;
const winSong = new Audio("song.m4a");
winSong.volume = 0.7; // 0.0 to 1.0

const VALID_SET = new Set([...VALID_GUESSES, ...WORD_LIST]);

// ========== DOM ELEMENTS ==========
const gameBoard = document.getElementById("game-board");
const guessInput = document.getElementById("guess-input");
const guessBtn = document.getElementById("guess-btn");
const messageEl = document.getElementById("message");
const definitionEl = document.getElementById("definition");
const attemptsEl = document.getElementById("attempts");
const winsEl = document.getElementById("wins");
const newGameBtn = document.getElementById("new-game-btn");
const keyboardEl = document.getElementById("keyboard");

// ========== GAME FUNCTIONS ==========

/**
 * Get a random word from the word list
 */
function getRandomWord() {
  const randomIndex = Math.floor(Math.random() * WORD_LIST.length);
  return WORD_LIST[randomIndex];
}

/**
 * External API: Free Dictionary API (https://dictionaryapi.dev/)
 * Fetches the definition of the chosen word and shows it to the player as a clue.
 */
async function loadDefinition(word) {
  definitionEl.textContent = "Loading clue...";

  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    if (!res.ok) throw new Error(`Dictionary API returned ${res.status}`);

    const data = await res.json();

    // If the player clicked New Game while we were waiting, ignore this result
    if (word !== gameState.targetWord) return;

    const meaning = data[0].meanings[0];
    // Hide the answer if the definition happens to contain it
    const text = meaning.definitions[0].definition.replace(new RegExp(word, "gi"), "_____");
    definitionEl.textContent = `Clue (${meaning.partOfSpeech}): ${text}`;
  } catch (err) {
    console.error("Definition lookup failed:", err);
    if (word === gameState.targetWord) {
      definitionEl.textContent = "No clue available for this word.";
    }
  }
}

/**
 * Initialize a new game
 */
function initGame() {
  confettiTimers.forEach(clearTimeout);
  confettiTimers = [];
  document.querySelectorAll(".confetti").forEach(c => c.remove());

  gameState.targetWord = getRandomWord();
  gameState.guesses = [];
  gameState.currentAttempt = 0;
  gameState.status = "playing";

  document.getElementById("win-image-wrap").classList.remove("show");
  winSong.pause();
  winSong.currentTime = 0;

  console.log("Target word:", gameState.targetWord);

  // Clear UI
  gameBoard.innerHTML = "";
  messageEl.textContent = "";
  messageEl.className = "message";
  guessInput.value = "";
  guessInput.disabled = false;
  guessBtn.disabled = false;

  buildKeyboard();

  // Create empty rows
  for (let i = 0; i < gameState.maxAttempts; i++) {
    const row = document.createElement("div");
    row.className = "row";
    row.id = `row-${i}`;

    for (let j = 0; j < 5; j++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.id = `cell-${i}-${j}`;
      row.appendChild(cell);
    }

    gameBoard.appendChild(row);
  }

  // Update stats
  attemptsEl.textContent = "0";
  winsEl.textContent = gameState.wins;

  // Fetch the clue for the new word from the dictionary API
  loadDefinition(gameState.targetWord);

  console.log("Game initialized!");
}

/**
 * Validate the user's guess
 */
function validateGuess(guess) {
  if (guess === "trump") {
    return { valid: false, message: "Don't say his name!" };
  }
  if (guess.length !== 5) {
    return { valid: false, message: "Word must be 5 letters!" };
  }
  if (!/^[a-zA-Z]+$/.test(guess)) {
    return { valid: false, message: "Word must contain only letters!" };
  }
  if (!VALID_SET.has(guess.toLowerCase())) {
    return { valid: false, message: "Not a valid word" };
  }
  return { valid: true, message: "" };
}

/**
 * Check the guess against the target word
 */
function checkGuess(guess, target) {
  const result = [];
  const targetLetters = target.split("");
  const guessLetters = guess.toLowerCase().split("");

  // First pass: find exact matches (green)
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] === targetLetters[i]) {
      result[i] = "correct";
      targetLetters[i] = null; // Mark as used
    } else {
      result[i] = "absent"; // Default to absent
    }
  }

  // Second pass: find partial matches (yellow)
  for (let i = 0; i < 5; i++) {
    if (result[i] === "correct") continue;

    const index = targetLetters.indexOf(guessLetters[i]);
    if (index !== -1) {
      result[i] = "present";
      targetLetters[index] = null; // Mark as used
    }
  }

  return result;
}

/**
 * Update the UI with the guess result
 */
function updateBoard(guess, result) {
  const rowIndex = gameState.currentAttempt;

  for (let i = 0; i < 5; i++) {
    const cell = document.getElementById(`cell-${rowIndex}-${i}`);
    cell.textContent = guess[i].toUpperCase();
    cell.classList.add(result[i]);
  }
}

// ========== WIN EFFECTS ==========
function celebrateWin() {
  winSong.currentTime = SONG_START;
  // play() returns a promise; the browser may block autoplay, so catch that quietly
  winSong.play().catch(err => console.warn("Audio blocked:", err));

  const rowIndex = gameState.currentAttempt - 1;

  for (let i = 0; i < 5; i++) {
    const cell = document.getElementById(`cell-${rowIndex}-${i}`);
    cell.style.animationDelay = `${i * 100}ms`;
    cell.classList.add("win-bounce");
  }
  document.getElementById("win-image-wrap").classList.add("show");

  // 10 waves of confetti, 600ms apart
  const waves = 10;
  for (let i = 0; i < waves; i++) {
    confettiTimers.push(setTimeout(() => launchConfetti(), i * 600));
  }
}

function launchConfetti(count = 80) {
  const colors = ["#6aaa64", "#c9b458", "#e74c3c", "#3498db", "#9b59b6"];

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${2 + Math.random() * 2}s`;
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    document.body.appendChild(piece);

    piece.addEventListener("animationend", () => piece.remove());
  }
}

/**
 * Handle the user's guess
 */
function handleGuess() {
  const guess = guessInput.value.toLowerCase().trim();

  // Validate
  const validation = validateGuess(guess);
  if (!validation.valid) {
    messageEl.textContent = validation.message;
    return;
  }

  // Check guess
  const result = checkGuess(guess, gameState.targetWord);
  gameState.guesses.push({ word: guess, result });

  // Update UI
  updateBoard(guess, result);
  updateKeyboard(guess, result);
  gameState.currentAttempt++;
  attemptsEl.textContent = gameState.currentAttempt;

  // Check win/lose
  if (guess === gameState.targetWord) {
    gameState.status = "won";
    gameState.wins++;
    winsEl.textContent = gameState.wins;
    messageEl.textContent = "You did it!";
    messageEl.className = "message win";
    endGame();
    celebrateWin();
  } else if (gameState.currentAttempt >= gameState.maxAttempts) {
    gameState.status = "lost";
    messageEl.textContent = `Try Again, the word was "${gameState.targetWord.toUpperCase()}"`;
    messageEl.className = "message lose";
    endGame();
  } else {
    messageEl.textContent = `Attempt ${gameState.currentAttempt}/${gameState.maxAttempts}`;
  }

  // Clear input
  guessInput.value = "";
  guessInput.focus();
}

/**
 * End the game (disable input)
 */
function endGame() {
  guessInput.disabled = true;
  guessBtn.disabled = true;
}

// ========== EVENT LISTENERS ==========
guessBtn.addEventListener("click", handleGuess);

guessInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleGuess();
  }
});

newGameBtn.addEventListener("click", initGame);

// ========== ON-SCREEN KEYBOARD ==========
const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

// Higher number wins, so a green key never turns back to yellow or gray
const STATUS_RANK = { absent: 1, present: 2, correct: 3 };

/**
 * Build the keyboard with all keys in their default (unused) state
 */
function buildKeyboard() {
  keyboardEl.innerHTML = "";

  KEY_ROWS.forEach(letters => {
    const row = document.createElement("div");
    row.className = "key-row";

    letters.split("").forEach(letter => {
      const key = document.createElement("div");
      key.className = "key";
      key.id = `key-${letter}`;
      key.textContent = letter.toUpperCase();
      row.appendChild(key);
    });

    keyboardEl.appendChild(row);
  });
}

/**
 * Color the keys for the letters in the latest guess
 */
function updateKeyboard(guess, result) {
  for (let i = 0; i < 5; i++) {
    const key = document.getElementById(`key-${guess[i]}`);
    const current = key.dataset.status;

    // Only upgrade a key's status, never downgrade it
    if (!current || STATUS_RANK[result[i]] > STATUS_RANK[current]) {
      key.dataset.status = result[i];
      key.className = `key ${result[i]}`;
    }
  }
}

// ========== START THE GAME ==========
initGame();