import { ANY_CATEGORY, CATEGORIES, findCategory, getCategory, questionsUrl, setCategory } from "./categories";

beforeEach(() => {
  window.localStorage.clear();
});

test("asks for 15 questions from the chosen area", () => {
  expect(questionsUrl(findCategory("23"))).toBe("https://opentdb.com/api.php?amount=15&category=23");
});

test("asks for questions from every area when none is chosen", () => {
  expect(questionsUrl(ANY_CATEGORY)).toBe("https://opentdb.com/api.php?amount=15");
});

test("remembers the chosen area", () => {
  expect(getCategory()).toBe(ANY_CATEGORY);
  setCategory("21");
  expect(getCategory()).toMatchObject({ id: "21", label: "Sports" });
});

test("falls back to any area for an unknown stored value", () => {
  window.localStorage.setItem("quizCategory", "999");
  expect(getCategory()).toBe(ANY_CATEGORY);
});

test("lists every area once", () => {
  const ids = CATEGORIES.map((category) => category.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toHaveLength(25);
});
