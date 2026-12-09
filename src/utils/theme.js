const THEME_STORAGE_KEY = 'aquatrack_dark_mode'
const LEGACY_RIDER_THEME_STORAGE_KEY = 'rider_dark_mode'

export function getSavedTheme() {
  const savedTheme =
    localStorage.getItem(THEME_STORAGE_KEY) ??
    localStorage.getItem(LEGACY_RIDER_THEME_STORAGE_KEY)

  return savedTheme === 'true'
}

export function applyTheme(isDarkMode) {
  document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light'
  document.body.classList.toggle('dark-mode', isDarkMode)
}

export function persistTheme(isDarkMode) {
  const savedTheme = String(isDarkMode)

  localStorage.setItem(THEME_STORAGE_KEY, savedTheme)
  localStorage.setItem(LEGACY_RIDER_THEME_STORAGE_KEY, savedTheme)
  applyTheme(isDarkMode)
}
