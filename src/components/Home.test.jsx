import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Home from "./Home";
import { getCategory, setCategory } from "../categories";
import { getPlayerEmail } from "../leaderboard";

const renderHome = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/quiz" element={<p>quiz page</p>} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  window.localStorage.clear();
});

test("starts on any area and offers every area", () => {
  renderHome();

  expect(screen.getAllByRole("radio")).toHaveLength(25);
  expect(screen.getByRole("radio", { name: /Any area/ })).toBeChecked();
});

test("starts the quiz with the email and the picked area", () => {
  renderHome();

  fireEvent.change(screen.getByLabelText("Enter email to start"), { target: { value: "Ana@Example.com" } });
  fireEvent.click(screen.getByRole("radio", { name: /History/ }));
  expect(screen.getByRole("radio", { name: /History/ })).toBeChecked();
  expect(screen.getByRole("radio", { name: /Any area/ })).not.toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Start Quiz" }));

  expect(screen.getByText("quiz page")).toBeInTheDocument();
  expect(getPlayerEmail()).toBe("ana@example.com");
  expect(getCategory()).toMatchObject({ id: "23", label: "History" });
});

test("preselects the area picked last time", () => {
  setCategory("21");
  renderHome();

  expect(screen.getByRole("radio", { name: /Sports/ })).toBeChecked();
});
