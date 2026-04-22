import { addActivity, appState, getCustomerById, saveData } from './state.js';
import { escapeHtml, nowIso, uid } from './utils.js';

export function populateCrmForm(c) {
  if (!c) return;
  ['crmName','crmToken','crmEmail','crmPhone','crmBirthday','crmSuburb','crmReminderDate','crmReminderNote'].forEach(id => {
    const k = id.replace('crm','');
    const key = k.charAt(0).toLowerCase() + k.slice(1);
    document.getElementById(id).value = c[key] || '';
  });
  document.getElementById('crmPreferredContact').value = c.preferredContact || 'sms';
  document.getElementById('crmStatus').value = c.status || 'active';
  document.getElementById('crmTier').value = c.tier || 'Standard';
  document.getElementById('crmPoints').value = c.points || 0;
}

export function resetCrmForm() {
  appState.selectedCrmCustomerId = null;
  ['crmName','crmToken','crmEmail','crmPhone','crmBirthday','crmSuburb','crmReminderDate','crmReminderNote'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('crmPreferredContact').value = 'sms';
  document.getElementById('crmStatus').value = 'active';
  document.getElementById('crmTier').value = 'Standard';
  document.getElementById('crmPoints').value = 0;
}

export function saveCustomerFromForm() {
  const name = document.getElementById('crmName').value.trim();
  if (!name) return false;
  let c = getCustomerById(appState.selectedCrmCustomerId);
  if (!c) {
    c = { id: uid('cust'), token: document.getElementById('crmToken').value.trim() || `CUST-${1000 + appState.customers.length + 1}`, visits: 0, notes: [], redemptions: [], createdAt: nowIso() };
    appState.customers.push(c); addActivity('customer_create', c.id, 'Customer created');
  }
  c.name = name; c.token = document.getElementById('crmToken').value.trim() || c.token;
  c.email = document.getElementById('crmEmail').value.trim(); c.phone = document.getElementById('crmPhone').value.trim();
  c.birthday = document.getElementById('crmBirthday').value || '';
  c.suburb = document.getElementById('crmSuburb').value.trim();
  c.preferredContact = document.getElementById('crmPreferredContact').value;
  c.status = document.getElementById('crmStatus').value;
  c.reminderDate = document.getElementById('crmReminderDate').value || '';
  c.reminderNote = document.getElementById('crmReminderNote').value.trim();
  c.tier = document.getElementById('crmTier').value; c.points = Math.max(0, Number(document.getElementById('crmPoints').value || 0));
  c.lastInteractionAt = c.lastInteractionAt || nowIso();
  saveData(); return true;
}

export function deleteSelectedCustomer() {
  if (!appState.selectedCrmCustomerId) return false;
  const idx = appState.customers.findIndex(c => c.id === appState.selectedCrmCustomerId);
  if (idx < 0) return false;
  const [removed] = appState.customers.splice(idx, 1);
  addActivity('customer_delete', removed.id, 'Customer deleted');
  saveData(); resetCrmForm(); return true;
}

export function createReminder() {
  const c = getCustomerById(appState.selectedCrmCustomerId);
  if (!c) return false;
  c.reminderDate = document.getElementById('crmReminderDate').value || c.reminderDate || '';
  c.reminderNote = document.getElementById('crmReminderNote').value.trim() || c.reminderNote || '';
  if (!c.reminderDate) return false;
  addActivity('reminder_created', c.id, c.reminderNote || 'Reminder created'); saveData();
  return true;
}

export function renderCrmList() {
  const q = document.getElementById('crmSearch').value.trim().toLowerCase();
  const filtered = appState.customers.filter(c => (`${c.name} ${c.token} ${c.email || ''} ${c.phone || ''} ${c.suburb || ''}`).toLowerCase().includes(q));
  document.getElementById('crmList').innerHTML = filtered.length
    ? `<table><tr><th>Name</th><th>Status</th><th>Tier</th><th>Points</th><th>Suburb</th></tr>${filtered.map(c => `<tr class="crm-row" data-cid="${c.id}"><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.status || 'active')}</td><td>${escapeHtml(c.tier || 'Standard')}</td><td>${c.points || 0}</td><td>${escapeHtml(c.suburb || '-')}</td></tr>`).join('')}</table>`
    : '<p class="muted">No customers found.</p>';
  document.querySelectorAll('.crm-row').forEach(row => row.addEventListener('click', () => {
    appState.selectedCrmCustomerId = row.dataset.cid;
    const customer = getCustomerById(row.dataset.cid);
    populateCrmForm(customer);
    renderCustomerTimeline(customer);
  }));
}

export function renderCustomerTimeline(c) {
  if (!c) { document.getElementById('crmTimeline').textContent = 'Select a customer to view timeline.'; return; }
  const timeline = appState.activity.filter(a => a.customerId === c.id).slice(0, 12);
  document.getElementById('crmTimeline').innerHTML = timeline.length
    ? `<ul>${timeline.map(t => `<li><strong>${escapeHtml(t.type)}</strong>: ${escapeHtml(t.details || '')} <span class="muted">(${new Date(t.at).toLocaleString()})</span></li>`).join('')}</ul>`
    : '<span class="muted">No timeline events yet.</span>';
}
