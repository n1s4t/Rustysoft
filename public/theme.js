try {
  const theme = localStorage.getItem('rustysoft-theme');
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {
  // The default theme also works when browser storage is disabled.
}
