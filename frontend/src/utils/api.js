export function getApiUrl() {
  try {
    const saved = JSON.parse(localStorage.getItem('cognisuite-settings') || '{}');
    if (saved.apiUrl && typeof saved.apiUrl === 'string' && saved.apiUrl.trim()) {
      return saved.apiUrl.trim().replace(/\/+$/, '');
    }
  } catch {
    // Ignore malformed localStorage
  }
  return (import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com').replace(/\/+$/, '');
}
