const STORAGE_KEY = "leadflow.searchHistory.v1";

export function loadSearchHistory() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  try {
    const history = JSON.parse(stored);
    if (!Array.isArray(history)) {
      throw new Error("Stored search history must be an array.");
    }
    return history;
  } catch (error) {
    throw new Error("Unable to read LeadFlow search history from localStorage.", {
      cause: error,
    });
  }
}

export function saveSearchHistory(history) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}
