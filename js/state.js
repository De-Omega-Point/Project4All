import { uid, nowIso } from './utils.js';

export const storageKeys = { data: 'loyalty4all.data.v3', branding: 'loyalty4all.branding.v3' };

export const appState = {
  customers: [],
  activity: [],
  currentCustomerId: null,
  selectedCrmCustomerId: null,
  usbPrinter: null,
  camera: { stream: null, scanning: false, detector: null, frameTimer: null },
  branding: { businessName: 'Loyalty-4-All', brandColour: '#2e7d32', brandLogo: '' }
};

export function saveData() {
  localStorage.setItem(storageKeys.data, JSON.stringify({ customers: appState.customers, activity: appState.activity }));
}

export function loadData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKeys.data) || '{}');
    if (Array.isArray(parsed.customers)) appState.customers = parsed.customers;
    if (Array.isArray(parsed.activity)) appState.activity = parsed.activity;
  } catch {}
}

export function addActivity(type, customerId, details='') {
  appState.activity.unshift({ id: uid('act'), type, customerId, details, at: nowIso() });
  appState.activity = appState.activity.slice(0, 300);
  saveData();
}

export function getCustomerById(id) { return appState.customers.find(c => c.id === id) || null; }
export function findCustomerByToken(token) {
  const t = String(token || '').trim().toLowerCase();
  return appState.customers.find(c => String(c.token || '').toLowerCase() === t) || null;
}
export function customerTierForPoints(points) { if (points >= 100) return 'VIP'; if (points >= 30) return 'Regular'; return 'Standard'; }

export function defaultSeedIfEmpty() {
  if (appState.customers.length) return;
  appState.customers.push({
    id: uid('cust'), token: 'CUST-1001', name: 'Avery Carter', email: 'avery@example.com', phone: '0412 345 678',
    birthday: '', suburb: 'Brunswick', preferredContact: 'sms', status: 'active', reminderDate: '', reminderNote: '',
    tier: 'Regular', points: 10, visits: 1, notes: [], redemptions: [], createdAt: nowIso(), lastInteractionAt: nowIso()
  });
  saveData();
}
