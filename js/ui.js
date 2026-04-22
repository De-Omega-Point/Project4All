import { renderAlerts } from './alerts.js';
import { renderCardOptions, renderCardPreviewForCustomer } from './cards.js';
import { renderCrmList } from './crm.js';
import { appState, getCustomerById } from './state.js';
import { escapeHtml, todayYmd } from './utils.js';

export const screens = [
  { id: 'counter', label: 'Counter Mode' }, { id: 'dashboard', label: 'Owner Dashboard' }, { id: 'crm', label: 'Customers / CRM' },
  { id: 'card', label: 'Card Studio' }, { id: 'qr', label: 'QR Tools' }, { id: 'campaigns', label: 'Campaigns' }, { id: 'settings', label: 'Settings' }
];

export function toast(msg) { document.getElementById('counterNotice').textContent = msg; }

export function setCurrentCustomer(c) {
  appState.currentCustomerId = c ? c.id : null;
  document.getElementById('currentCustomerSummary').innerHTML = c ? `<strong>${escapeHtml(c.name)}</strong><br/>Token: ${escapeHtml(c.token)}<br/>Points: ${c.points || 0} · Visits: ${c.visits || 0} · Tier: ${escapeHtml(c.tier || 'Standard')}` : 'No customer selected yet.';
}

export function autoClearCounter() {
  setTimeout(() => { document.getElementById('scanInput').value = ''; document.getElementById('manualLookup').value = ''; }, 300);
}

export function renderDashboard() {
  document.getElementById('kpiCustomers').textContent = appState.customers.length;
  document.getElementById('kpiVisits').textContent = appState.customers.reduce((a,c) => a + Number(c.visits || 0), 0);
  document.getElementById('kpiPoints').textContent = appState.customers.reduce((a,c) => a + Number(c.points || 0), 0);
  const top = [...appState.customers].sort((a,b) => (b.points || 0) - (a.points || 0)).slice(0,5);
  document.getElementById('topCustomers').innerHTML = top.length ? `<table><tr><th>Name</th><th>Tier</th><th>Points</th></tr>${top.map(c => `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.tier || 'Standard')}</td><td>${c.points || 0}</td></tr>`).join('')}</table>` : '<p class="muted">No customers yet.</p>';
  const recent = appState.activity.slice(0,8);
  document.getElementById('recentActivity').innerHTML = recent.length ? `<ul>${recent.map(a => `<li><strong>${escapeHtml(a.type)}</strong> · ${escapeHtml(getCustomerById(a.customerId)?.name || 'Unknown')} · ${escapeHtml(a.details || '')}</li>`).join('')}</ul>` : '<p class="muted">No activity yet.</p>';
  const today = todayYmd();
  const rem = appState.customers.filter(c => c.reminderDate && c.reminderDate >= today).sort((a,b) => a.reminderDate.localeCompare(b.reminderDate)).slice(0,10);
  document.getElementById('upcomingReminders').innerHTML = rem.length ? `<table><tr><th>Name</th><th>Date</th><th>Note</th></tr>${rem.map(c => `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.reminderDate)}</td><td>${escapeHtml(c.reminderNote || '-')}</td></tr>`).join('')}</table>` : '<p class="muted">No upcoming reminders set.</p>';
  renderAlerts();
}

export function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${id}`).classList.add('active');
  document.querySelectorAll('nav button').forEach(btn => btn.classList.toggle('active', btn.dataset.screen === id));
  if (id === 'dashboard') renderDashboard();
}

export function buildNav() {
  const nav = document.getElementById('mainNav');
  nav.innerHTML = screens.map(s => `<button data-screen="${s.id}">${s.label}</button>`).join('');
  nav.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => showScreen(btn.dataset.screen)));
  nav.querySelector('button')?.classList.add('active');
}

export function renderAll() {
  renderDashboard(); renderCrmList(); renderCardOptions();
  const current = getCustomerById(appState.currentCustomerId); if (current) setCurrentCustomer(current);
  if (appState.customers[0]) renderCardPreviewForCustomer(document.getElementById('cardCustomer').value || appState.customers[0].id);
}
