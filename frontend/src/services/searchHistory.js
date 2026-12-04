function storageKey(userId) {
  return `leadflow.searchHistory.v1.${userId}`;
}

export function loadSearchHistory(userId) {
  const stored = window.localStorage.getItem(storageKey(userId));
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

export function saveSearchHistory(history, userId) {
  window.localStorage.setItem(storageKey(userId), JSON.stringify(history));
}
