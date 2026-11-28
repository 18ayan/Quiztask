import {
  formatTime,
  getLastResult,
  getPlayerEmail,
  getStanding,
  rankPlayers,
  recordResult,
  setPlayerEmail,
} from "./leaderboard";

const game = (email, score, timeMs, now) => recordResult({ email, score, total: 15, attempted: 15, timeMs, now });

beforeEach(() => {
  window.localStorage.clear();
});

test("ranks by score, then faster time, then earlier finish", () => {
  const ranked = rankPlayers([
    { email: "slow", score: 10, timeMs: 9000, finishedAt: 1 },
    { email: "top", score: 12, timeMs: 9000, finishedAt: 5 },
    { email: "fast", score: 10, timeMs: 4000, finishedAt: 9 },
    { email: "late", score: 10, timeMs: 9000, finishedAt: 2 },
  ]);
  expect(ranked.map((entry) => `${entry.rank}:${entry.email}`)).toEqual(["1:top", "2:fast", "3:slow", "4:late"]);
});

test("keeps one entry per player, holding their best game", () => {
  const first = game("Ana@Example.com", 9, 60000, 1);
  expect(first).toMatchObject({ name: "ana", personalBest: true, previousBest: null });

  const worse = game("ana@example.com", 7, 30000, 2);
  expect(worse).toMatchObject({ score: 7, personalBest: false, previousBest: 9 });
  expect(getStanding("ana@example.com").me).toMatchObject({ score: 9, rank: 1, games: 2 });

  const better = game("ana@example.com", 12, 90000, 3);
  expect(better).toMatchObject({ personalBest: true, previousBest: 9 });
  const standing = getStanding("ana@example.com");
  expect(standing.totalPlayers).toBe(1);
  expect(standing.me).toMatchObject({ score: 12, games: 3 });
  expect(getLastResult()).toMatchObject({ score: 12 });
});

test("returns the top five and the player's own rank below them", () => {
  [14, 13, 12, 11, 10, 9, 3].forEach((score, index) => game(`p${index}@x.io`, score, 1000, index));
  const standing = getStanding("p6@x.io");
  expect(standing.top.map((entry) => entry.score)).toEqual([14, 13, 12, 11, 10]);
  expect(standing.me).toMatchObject({ rank: 7, score: 3 });
  expect(standing.totalPlayers).toBe(7);
});

test("ignores unreadable stored data", () => {
  window.localStorage.setItem("quiztask.leaderboard", "{not json");
  window.localStorage.setItem("quiztask.lastResult", JSON.stringify({ score: "x" }));
  expect(getStanding("a@b.c")).toEqual({ top: [], me: null, totalPlayers: 0 });
  expect(getLastResult()).toBeNull();
});

test("stores the player email trimmed and lower-cased", () => {
  setPlayerEmail("  Ana@Example.com ");
  expect(getPlayerEmail()).toBe("ana@example.com");
});

test("formats times as minutes and seconds", () => {
  expect(formatTime(0)).toBe("0:00");
  expect(formatTime(65400)).toBe("1:05");
  expect(formatTime(30 * 60 * 1000)).toBe("30:00");
});
