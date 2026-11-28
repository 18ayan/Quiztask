import React from "react";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Result from "./Result";
import { recordResult, setPlayerEmail } from "../leaderboard";

const game = (email, score, attempted = 15, timeMs = 60000, category = null) =>
  recordResult({ email, score, total: 15, attempted, timeMs, category, now: score });

const renderResult = () =>
  render(
    <MemoryRouter>
      <Result />
    </MemoryRouter>
  );

const rows = () => screen.getAllByTestId("leaderboard-row").map((row) => row.textContent);

beforeEach(() => {
  window.localStorage.clear();
});

test("shows the score, the breakdown and the player's rank", () => {
  game("zed@x.io", 14);
  game("amy@x.io", 8);
  setPlayerEmail("me@x.io");
  game("me@x.io", 11, 13, 125000, "History");

  renderResult();

  expect(screen.getByTestId("area")).toHaveTextContent("Area: History");
  expect(screen.getByTestId("score")).toHaveTextContent("11/15");
  expect(screen.getByText("73% correct")).toBeInTheDocument();
  expect(screen.getByTestId("rank")).toHaveTextContent("Rank #2 of 3 players");
  expect(screen.getByText("Wrong").previousSibling).toHaveTextContent("2");
  expect(screen.getByText("Skipped").previousSibling).toHaveTextContent("2");
  expect(screen.getByText("Time", { selector: "p" }).previousSibling).toHaveTextContent("2:05");

  const list = rows();
  expect(list).toHaveLength(3);
  expect(list[0]).toContain("zed");
  expect(list[1]).toContain("me");
  expect(list[1]).toContain("You");
  expect(list[2]).toContain("amy");
});

test("lists only the top five and adds the player's own row below them", () => {
  [15, 14, 13, 12, 11, 10].forEach((score, index) => game(`p${index}@x.io`, score));
  setPlayerEmail("me@x.io");
  game("me@x.io", 4);

  renderResult();

  const list = rows();
  expect(list).toHaveLength(6);
  expect(list.slice(0, 5).some((row) => row.includes("You"))).toBe(false);
  const mine = within(screen.getByLabelText("Your position")).getByTestId("leaderboard-row");
  expect(mine).toHaveTextContent("Rank 7");
  expect(mine).toHaveTextContent("4/15");
  expect(screen.getByTestId("rank")).toHaveTextContent("Rank #7 of 7 players");
});

test("a weaker replay shows this game's score but keeps the best game on the board", () => {
  setPlayerEmail("me@x.io");
  game("me@x.io", 12);
  game("me@x.io", 6);

  renderResult();

  expect(screen.getByTestId("score")).toHaveTextContent("6/15");
  expect(screen.getByText(/Your best game \(12\/15\)/)).toBeInTheDocument();
  expect(rows()[0]).toContain("12/15");
});

test("without a finished quiz it invites the player to start one", () => {
  renderResult();

  expect(screen.getByText("No result to show yet")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Start a quiz" })).toHaveAttribute("href", "/");
  expect(screen.getByText(/No scores yet/)).toBeInTheDocument();
});
