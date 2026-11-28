// Scores live in this browser's localStorage because the app has no backend.
// Everything that touches storage is in this file, so a server-backed board
// only has to replace these functions.

const PLAYER_KEY = "userEmail";
const BOARD_KEY = "quiztask.leaderboard";
const LAST_RESULT_KEY = "quiztask.lastResult";

export const TOP_COUNT = 5;

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage can be full or blocked; the result page still gets the result
    // through router state.
  }
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function displayName(email) {
  return normalizeEmail(email).split("@")[0] || "Player";
}

export function getPlayerEmail() {
  try {
    return normalizeEmail(window.localStorage.getItem(PLAYER_KEY));
  } catch (error) {
    return "";
  }
}

export function setPlayerEmail(email) {
  try {
    window.localStorage.setItem(PLAYER_KEY, normalizeEmail(email));
  } catch (error) {
    // See write().
  }
}

// Higher score first, then the faster game, then whoever got there first.
export function compareResults(a, b) {
  return b.score - a.score || a.timeMs - b.timeMs || a.finishedAt - b.finishedAt;
}

export function rankPlayers(entries) {
  return [...entries].sort(compareResults).map((entry, index) => ({ ...entry, rank: index + 1 }));
}

function isEntry(entry) {
  return (
    entry &&
    typeof entry.email === "string" &&
    Number.isFinite(entry.score) &&
    Number.isFinite(entry.total) &&
    Number.isFinite(entry.timeMs) &&
    Number.isFinite(entry.finishedAt)
  );
}

function readBoard() {
  const board = read(BOARD_KEY, []);
  return Array.isArray(board) ? board.filter(isEntry) : [];
}

// Saves a finished game. The board keeps one entry per player: their best game.
export function recordResult({ email, score, total, attempted, timeMs, category = null, now = Date.now() }) {
  const key = normalizeEmail(email);
  const board = readBoard();
  const previous = board.find((entry) => entry.email === key) || null;
  const game = { email: key, name: displayName(key), score, total, attempted, timeMs, category, finishedAt: now };
  const personalBest = !previous || compareResults(game, previous) < 0;
  const entry = { ...(personalBest ? game : previous), games: ((previous && previous.games) || 0) + 1 };
  write(BOARD_KEY, [...board.filter((other) => other.email !== key), entry]);

  const result = { ...game, personalBest, previousBest: previous ? previous.score : null };
  write(LAST_RESULT_KEY, result);
  return result;
}

export function getLastResult() {
  const result = read(LAST_RESULT_KEY, null);
  return isEntry(result) ? result : null;
}

// The top players, plus where `email` stands even when that is below the top.
export function getStanding(email) {
  const ranked = rankPlayers(readBoard());
  const key = normalizeEmail(email);
  return {
    top: ranked.slice(0, TOP_COUNT),
    me: ranked.find((entry) => entry.email === key) || null,
    totalPlayers: ranked.length,
  };
}

export function formatTime(ms) {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
