import { addActivity, appState, customerTierForPoints, getCustomerById, saveData } from './state.js';
import { nowIso } from './utils.js';

export function handleScan(inputValue) {
  const token = (inputValue || document.getElementById('scanInput').value).trim();
  if (!token) return null;
  const customer = appState.customers.find(c => String(c.token).toLowerCase() === token.toLowerCase()) || null;
  if (customer) appState.currentCustomerId = customer.id;
  return customer;
}

export function addVisit(customerId = appState.currentCustomerId) {
  const c = getCustomerById(customerId); if (!c) return false;
  c.visits = Number(c.visits || 0) + 1; c.points = Number(c.points || 0) + 5;
  c.tier = customerTierForPoints(c.points); c.lastInteractionAt = nowIso();
  addActivity('visit', c.id, 'Checked in at counter'); saveData(); return true;
}

export function addNote(text = document.getElementById('counterNote').value, customerId = appState.currentCustomerId) {
  const c = getCustomerById(customerId); const note = String(text || '').trim();
  if (!c || !note) return false;
  c.notes = c.notes || []; c.notes.unshift({ text: note, at: nowIso() }); c.lastInteractionAt = nowIso();
  addActivity('note', c.id, note); saveData(); return true;
}

export function triggerReward(customerId = appState.currentCustomerId) {
  const c = getCustomerById(customerId); if (!c) return false;
  c.points = Number(c.points || 0) + 15; c.tier = customerTierForPoints(c.points); c.lastInteractionAt = nowIso();
  addActivity('reward_earned', c.id, 'Manual reward (+15 points)'); saveData(); return true;
}

export function redeemReward(description = document.getElementById('redeemDesc').value, customerId = appState.currentCustomerId) {
  const c = getCustomerById(customerId); const desc = String(description || '').trim();
  if (!c || !desc) return false;
  c.redemptions = c.redemptions || [];
  c.redemptions.unshift({ at: nowIso(), description: desc });
  c.lastInteractionAt = nowIso();
  addActivity('reward_redeemed', c.id, desc);
  saveData();
  return true;
}
