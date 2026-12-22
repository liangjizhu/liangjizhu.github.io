export function formatDate(dateStr, locale, month = 'long') {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'zh' ? 'zh-CN' : locale, {
      year: 'numeric',
      month,
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return dateStr;
  }
}

export function formatNumber(n, locale, digits = 0) {
  return n.toLocaleString(locale === 'zh' ? 'zh-CN' : locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: 'always',
  });
}
