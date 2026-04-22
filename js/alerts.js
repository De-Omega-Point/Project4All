import { appState } from './state.js';
import { isBirthdayToday, todayYmd, escapeHtml } from './utils.js';

export function generateAlerts() {
  const today = todayYmd();
  const now = new Date();
  return appState.customers.flatMap(c => {
    const alerts = [];
    const lastAt = c.lastInteractionAt ? new Date(c.lastInteractionAt) : null;
    if (!lastAt || ((now - lastAt) / (1000 * 60 * 60 * 24)) > 45) alerts.push({ type: 'inactive', customerId: c.id, text: `${c.name} has been inactive for 45+ days.` });
    if (isBirthdayToday(c.birthday || '')) alerts.push({ type: 'birthday', customerId: c.id, text: `Birthday today: ${c.name}.` });
    if (c.reminderDate && c.reminderDate <= today) alerts.push({ type: 'reminder', customerId: c.id, text: `Reminder due: ${c.name} - ${c.reminderNote || 'Follow up'}.` });
    return alerts;
  });
}

export function renderAlerts() {
  const alerts = generateAlerts().slice(0, 8);
  document.getElementById('alertsPanel').innerHTML = alerts.length
    ? alerts.map(a => `<div class="alert-pill">${escapeHtml(a.text)}</div>`).join('')
    : '<p class="muted">No urgent alerts right now.</p>';
  return alerts;
}
