import { appState } from './state.js';
import { isBirthdayToday, nowIso } from './utils.js';

export function loadCampaignTemplate(templateId = document.getElementById('campaignTemplate').value) {
  const templates = {
    welcome: 'Welcome to our loyalty club, {{name}}. Show this message next visit for a bonus.',
    winback: 'We miss you, {{name}}. Visit this week for double points.',
    vip: 'VIP offer for {{name}}: enjoy an exclusive reward on your next visit.',
    inactive: 'Hi {{name}}, it has been a while. Come back this week and receive a welcome-back reward.'
  };
  const value = templates[templateId] || templates.welcome;
  document.getElementById('campaignText').value = value;
  return value;
}

export function campaignRecipients(segment = document.getElementById('campaignSegment').value) {
  const now = new Date();
  if (segment === 'vip') return appState.customers.filter(c => c.tier === 'VIP');
  if (segment === 'inactive') return appState.customers.filter(c => !c.lastInteractionAt || ((now - new Date(c.lastInteractionAt)) / 86400000) > 45);
  if (segment === 'birthday') return appState.customers.filter(c => isBirthdayToday(c.birthday || ''));
  if (segment === 'sms') return appState.customers.filter(c => c.preferredContact === 'sms' && c.phone);
  return appState.customers;
}

export function prepareCampaign() {
  const message = document.getElementById('campaignText').value.trim();
  if (!message) return null;
  return { message, recipients: campaignRecipients(), createdAt: nowIso() };
}

export async function copyCampaignText() {
  const text = document.getElementById('campaignText').value;
  if (!text.trim()) return false;
  try { await navigator.clipboard.writeText(text); return true; } catch { document.getElementById('campaignText').select(); return document.execCommand('copy'); }
}

export function sendCampaignViaEmail() {
  const packet = prepareCampaign(); if (!packet) return false;
  const to = packet.recipients.map(r => r.email).filter(Boolean).join(',');
  if (!to) return false;
  window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent('Loyalty update')}&body=${encodeURIComponent(packet.message)}`;
  return true;
}

export function sendCampaignViaSms() {
  const packet = prepareCampaign(); if (!packet) return false;
  const recipient = packet.recipients.find(r => r.phone);
  if (!recipient) return false;
  window.location.href = `sms:${encodeURIComponent(recipient.phone)}?body=${encodeURIComponent(packet.message)}`;
  return true;
}
