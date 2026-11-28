import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Leaderboard from "./Leaderboard";
import { formatTime, getLastResult, getPlayerEmail, getStanding } from "../leaderboard";

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function headline(percent) {
  if (percent >= 80) return "Congratulations 🎊";
  if (percent >= 50) return "Well played 👏";
  return "Good effort 💪";
}

function ScoreRing({ score, total }) {
  const fraction = total ? score / total : 0;
  // Starts empty and fills after the first paint so the ring animates in.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setShown(fraction));
    return () => window.cancelAnimationFrame(frame);
  }, [fraction]);

  return (
    <div className="relative h-48 w-48 shrink-0 md:h-56 md:w-56">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={RING_RADIUS} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="10" />
        {score > 0 && (
          <circle
            cx="60"
            cy="60"
            r={RING_RADIUS}
            fill="none"
            stroke="#FCC822"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - shown)}
            className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Your score</p>
        <p className="text-6xl font-bold leading-none" data-testid="score">
          {score}
          <span className="text-2xl font-semibold text-white/70">/{total}</span>
        </p>
        <p className="mt-1 text-sm font-semibold text-[#FCC822]">{Math.round(fraction * 100)}% correct</p>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div className="rounded-xl bg-white/10 px-3 py-3 text-center">
      <p className={`text-2xl font-bold ${tone}`}>{value}</p>
      <p className="text-xs text-white/80">{label}</p>
    </div>
  );
}

const primaryButton =
  "rounded-full bg-[#FCC822] px-6 py-3 text-center font-bold text-[#313131] transition hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60";
const secondaryButton =
  "rounded-full border-2 border-white/40 px-6 py-3 text-center font-bold text-white transition hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60";

function Result() {
  const location = useLocation();
  const [result] = useState(() => {
    const latest = (location.state && location.state.result) || getLastResult();
    const player = getPlayerEmail();
    // Another player has signed in since this game was played.
    return latest && player && latest.email !== player ? null : latest;
  });
  const [standing] = useState(() => getStanding(result ? result.email : getPlayerEmail()));
  const { me, totalPlayers } = standing;

  let summary = null;
  if (result) {
    const wrong = result.attempted - result.score;
    const skipped = result.total - result.attempted;
    const percent = result.total ? (result.score / result.total) * 100 : 0;
    summary = (
      <div className="flex flex-col items-center gap-6 text-center motion-safe:animate-rise">
        <div>
          <h1 className="text-3xl font-bold text-white md:text-5xl">{headline(percent)}</h1>
          <p className="mt-2 text-lg text-white/80">
            Quiz complete, <span className="font-semibold text-white">{result.name}</span>
          </p>
        </div>

        <ScoreRing score={result.score} total={result.total} />

        <div className="flex flex-wrap items-center justify-center gap-2">
          {me && (
            <p className="rounded-full bg-[#734EDC] px-4 py-2 text-sm font-semibold text-white" data-testid="rank">
              Rank <span className="text-lg font-bold">#{me.rank}</span> of {totalPlayers}{" "}
              {totalPlayers === 1 ? "player" : "players"}
            </p>
          )}
          {result.category && (
            <p className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white" data-testid="area">
              Area: {result.category}
            </p>
          )}
          {result.personalBest && result.previousBest !== null && (
            <p className="rounded-full bg-green-500/20 px-4 py-2 text-sm font-semibold text-green-300">
              New personal best
            </p>
          )}
        </div>
        {me && !result.personalBest && (
          <p className="-mt-3 text-sm text-white/80">
            Your best game ({me.score}/{me.total}) keeps your place on the leaderboard.
          </p>
        )}

        <div className="grid w-full max-w-md grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Correct" value={result.score} tone="text-green-300" />
          <Stat label="Wrong" value={wrong} tone="text-red-300" />
          <Stat label="Skipped" value={skipped} tone="text-white" />
          <Stat label="Time" value={formatTime(result.timeMs)} tone="text-[#FCC822]" />
        </div>

        <div className="flex w-full max-w-md flex-col gap-3 md:flex-row md:justify-center">
          <Link to="/quiz" className={primaryButton}>
            Play again
          </Link>
          <Link to="/" className={secondaryButton}>
            Back to home
          </Link>
        </div>
      </div>
    );
  } else {
    summary = (
      <div className="flex flex-col items-center gap-6 text-center">
        <img src={`${process.env.PUBLIC_URL}/winners.svg`} alt="" className="h-44 w-44 md:h-56 md:w-56" />
        <div>
          <h1 className="text-3xl font-bold text-white md:text-4xl">No result to show yet</h1>
          <p className="mt-2 text-white/80">Finish a quiz to see your score and where you rank.</p>
        </div>
        <Link to="/" className={primaryButton}>
          Start a quiz
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#313131] p-3 font-poppins md:p-10">
      <div className="flex flex-1 flex-col rounded-2xl bg-[#734EDC] py-3 pl-3 shadow-2xl md:py-6 md:pl-6">
        <main className="grid flex-1 grid-cols-1 content-center items-center gap-8 rounded-2xl bg-[#545757] p-3 md:p-8 lg:grid-cols-2 lg:gap-10 lg:p-10">
          {summary}
          <Leaderboard top={standing.top} me={me} totalPlayers={totalPlayers} />
        </main>
      </div>
    </div>
  );
}

export default Result;
