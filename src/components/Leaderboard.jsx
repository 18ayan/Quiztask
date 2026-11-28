import React from "react";
import { TOP_COUNT, formatTime } from "../leaderboard";

const MEDALS = ["🥇", "🥈", "🥉"];

function Row({ entry, isMe, delay }) {
  const medal = MEDALS[entry.rank - 1];
  const percent = entry.total ? Math.round((entry.score / entry.total) * 100) : 0;
  return (
    <li
      data-testid="leaderboard-row"
      aria-current={isMe ? "true" : undefined}
      style={{ animationDelay: `${delay}ms` }}
      className={`flex items-center gap-2 rounded-xl px-3 py-3 motion-safe:animate-rise md:gap-4 md:px-4 ${
        isMe ? "bg-[#FCC822]/15 ring-2 ring-[#FCC822]" : "bg-white/5"
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold md:h-10 md:w-10 ${
          medal ? "bg-white/10 text-xl md:text-2xl" : "border border-white/30 text-sm text-white"
        }`}
      >
        <span className="sr-only">Rank </span>
        {medal ? (
          <>
            <span aria-hidden="true">{medal}</span>
            <span className="sr-only">{entry.rank}</span>
          </>
        ) : (
          entry.rank
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-semibold text-white">
          <span className="truncate">{entry.name}</span>
          {isMe && (
            <span className="shrink-0 rounded-full bg-[#FCC822] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#313131]">
              You
            </span>
          )}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className="h-full rounded-full bg-[#FCC822]" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="w-14 shrink-0 text-right tabular-nums">
        <p className="text-lg font-bold leading-tight text-white">
          {entry.score}
          <span className="text-sm font-medium text-white/70">/{entry.total}</span>
        </p>
        <p className="text-xs text-white/70">
          <span className="sr-only">Time </span>
          {formatTime(entry.timeMs)}
        </p>
      </div>
    </li>
  );
}

function Leaderboard({ top, me, totalPlayers }) {
  const meInTop = me && top.some((entry) => entry.email === me.email);
  const openSpots = Math.max(0, TOP_COUNT - top.length);

  return (
    <section aria-labelledby="leaderboard-title" className="rounded-2xl bg-[#3a3c3c] p-3 shadow-xl md:p-6">
      <header className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FCC822]">Leaderboard</p>
          <h2 id="leaderboard-title" className="text-xl font-bold text-white md:text-2xl">
            Top {TOP_COUNT} players
          </h2>
        </div>
        <p className="whitespace-nowrap text-sm text-white/70">
          {totalPlayers} {totalPlayers === 1 ? "player" : "players"}
        </p>
      </header>

      {top.length === 0 ? (
        <p className="rounded-xl bg-white/5 px-4 py-8 text-center text-white/80">
          No scores yet. Finish a quiz to take first place.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {top.map((entry, index) => (
            <Row key={entry.email} entry={entry} isMe={Boolean(me) && entry.email === me.email} delay={index * 80} />
          ))}
          {Array.from({ length: openSpots }, (_, index) => (
            <li
              key={`open-${index}`}
              aria-hidden="true"
              className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 px-3 py-3 text-sm text-white/50 md:gap-4 md:px-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-dashed border-white/20 md:h-10 md:w-10">
                {top.length + index + 1}
              </span>
              Open spot
            </li>
          ))}
        </ol>
      )}

      {me && !meInTop && (
        <>
          <p className="py-1 text-center text-xl leading-none tracking-[0.4em] text-white/50" aria-hidden="true">
            ···
          </p>
          <ol className="flex flex-col gap-2" aria-label="Your position">
            <Row entry={me} isMe delay={TOP_COUNT * 80} />
          </ol>
        </>
      )}

      <p className="mt-4 text-xs text-white/70">
        Ranked by score, then by fastest time. Each player's best game counts. Scores are saved in this browser.
      </p>
    </section>
  );
}

export default Leaderboard;
