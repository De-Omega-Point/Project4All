import { appState, getCustomerById } from './state.js';
import { escapeHtml } from './utils.js';

export function renderCardOptions() {
  const select = document.getElementById('cardCustomer');
  select.innerHTML = appState.customers.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.token)})</option>`).join('');
}

export function renderCardPreviewForCustomer(customerId = document.getElementById('cardCustomer').value) {
  const c = getCustomerById(customerId); if (!c) return false;
  document.getElementById('cardCustomerName').textContent = c.name;
  document.getElementById('cardCustomerTier').textContent = `Tier: ${c.tier}`;
  document.getElementById('cardCustomerToken').textContent = c.token;
  return true;
}

export function exportCardPng() {
  const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 380;
  const ctx = canvas.getContext('2d'); if (!ctx) return false;
  const g = ctx.createLinearGradient(0,0,640,380); g.addColorStop(0, getComputedStyle(document.documentElement).getPropertyValue('--brand-colour').trim() || '#2e7d32'); g.addColorStop(1,'#111827');
  ctx.fillStyle = g; ctx.fillRect(0,0,640,380); ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px sans-serif'; ctx.fillText(document.getElementById('cardBrandName').textContent, 30, 58);
  ctx.font = 'bold 42px sans-serif'; ctx.fillText(document.getElementById('cardCustomerName').textContent, 30, 160);
  ctx.font = '26px sans-serif'; ctx.fillText(document.getElementById('cardCustomerTier').textContent, 30, 210);
  ctx.font = '24px monospace'; ctx.fillText(document.getElementById('cardCustomerToken').textContent, 30, 330);
  const link = document.createElement('a'); link.href = canvas.toDataURL('image/png'); link.download = 'loyalty-card.png'; link.click(); return true;
}

export function emailCardImage() {
  const c = getCustomerById(document.getElementById('cardCustomer').value);
  if (!c?.email) return false;
  window.location.href = `mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent('Your loyalty card')}&body=${encodeURIComponent(`Hi ${c.name}, your token is ${c.token}.`)}`;
  return true;
}

export function batchPrintA4() {
  const win = window.open('', '_blank'); if (!win) return false;
  const html = appState.customers.map(c => `<div style="width:85.6mm;height:54mm;border:1px solid #ccc;border-radius:4mm;margin:4mm;padding:4mm;display:inline-block;">${escapeHtml(appState.branding.businessName)}<br>${escapeHtml(c.name)}<br>${escapeHtml(c.token)}</div>`).join('');
  win.document.write(`<html><body>${html}</body></html>`); win.document.close(); win.print(); return true;
}
