export const SETTINGS_KEY = 'bananaQuizSettings';
export const DEFAULT_THEME = 'light';

export function normalizeTheme(theme) {
    return theme === 'dark' ? 'dark' : DEFAULT_THEME;
}

export function getSavedTheme() {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_THEME;
        const parsed = JSON.parse(raw);
        return normalizeTheme(parsed?.theme);
    } catch {
        return DEFAULT_THEME;
    }
}

export function saveTheme(theme) {
    const nextTheme = normalizeTheme(theme);
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...parsed, theme: nextTheme }));
    } catch {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({ theme: nextTheme }));
    }
    return nextTheme;
}

export function applyTheme(theme) {
    const nextTheme = normalizeTheme(theme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    document.body.setAttribute('data-theme', nextTheme);
    window.dispatchEvent(new CustomEvent('banana-theme-change', { detail: nextTheme }));
    return nextTheme;
}
