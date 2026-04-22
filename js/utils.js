export const uid = (prefix='id') => `${prefix}_${Math.random().toString(36).slice(2,9)}`;
export const nowIso = () => new Date().toISOString();
export function escapeHtml(str='') {
  return String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
}
export const todayYmd = () => new Date().toISOString().slice(0,10);
export function isBirthdayToday(ymd) {
  if (!ymd) return false;
  const t = todayYmd().slice(5);
  return ymd.slice(5) === t;
}
