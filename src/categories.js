// Quiz areas. The ids are Open Trivia DB category ids (https://opentdb.com/api_category.php).

const CATEGORY_KEY = "quizCategory";
const QUESTION_COUNT = 15;

export const ANY_CATEGORY = { id: "any", label: "Any area", icon: "✨" };

export const CATEGORIES = [
  ANY_CATEGORY,
  { id: "9", label: "General Knowledge", icon: "🧠" },
  { id: "17", label: "Science & Nature", icon: "🌿" },
  { id: "18", label: "Computers", icon: "💻" },
  { id: "19", label: "Mathematics", icon: "🔢" },
  { id: "30", label: "Gadgets", icon: "🔋" },
  { id: "23", label: "History", icon: "🏛️" },
  { id: "22", label: "Geography", icon: "🌍" },
  { id: "24", label: "Politics", icon: "🗳️" },
  { id: "20", label: "Mythology", icon: "⚡" },
  { id: "21", label: "Sports", icon: "⚽" },
  { id: "27", label: "Animals", icon: "🦁" },
  { id: "28", label: "Vehicles", icon: "🚗" },
  { id: "25", label: "Art", icon: "🎨" },
  { id: "26", label: "Celebrities", icon: "⭐" },
  { id: "10", label: "Books", icon: "📚" },
  { id: "11", label: "Film", icon: "🍿" },
  { id: "12", label: "Music", icon: "🎸" },
  { id: "14", label: "Television", icon: "📺" },
  { id: "13", label: "Musicals & Theatre", icon: "🎭" },
  { id: "15", label: "Video Games", icon: "👾" },
  { id: "16", label: "Board Games", icon: "🎲" },
  { id: "29", label: "Comics", icon: "💥" },
  { id: "31", label: "Anime & Manga", icon: "🍥" },
  { id: "32", label: "Cartoons", icon: "🐭" },
];

export function findCategory(id) {
  return CATEGORIES.find((category) => category.id === String(id)) || ANY_CATEGORY;
}

// The area the player last chose on the home page.
export function getCategory() {
  try {
    return findCategory(window.localStorage.getItem(CATEGORY_KEY));
  } catch (error) {
    return ANY_CATEGORY;
  }
}

export function setCategory(id) {
  try {
    window.localStorage.setItem(CATEGORY_KEY, findCategory(id).id);
  } catch (error) {
    // Storage can be full or blocked; the quiz then asks about any area.
  }
}

export function questionsUrl(category) {
  const area = category.id === ANY_CATEGORY.id ? "" : `&category=${category.id}`;
  return `https://opentdb.com/api.php?amount=${QUESTION_COUNT}${area}`;
}
