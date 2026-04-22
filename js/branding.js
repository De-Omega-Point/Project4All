import { appState, storageKeys } from './state.js';

export function applyBranding() {
  document.documentElement.style.setProperty('--brand-colour', appState.branding.brandColour || '#2e7d32');
  document.getElementById('brandTitle').textContent = appState.branding.businessName;
  document.getElementById('cardBrandName').textContent = appState.branding.businessName;
  const logo = document.getElementById('brandLogoPreview');
  if (appState.branding.brandLogo) { logo.src = appState.branding.brandLogo; logo.style.display = 'block'; }
  else { logo.style.display = 'none'; logo.removeAttribute('src'); }
}

export function loadBranding() {
  try { appState.branding = { ...appState.branding, ...JSON.parse(localStorage.getItem(storageKeys.branding) || '{}') }; } catch {}
  applyBranding();
  document.getElementById('settingsBusinessName').value = appState.branding.businessName;
  document.getElementById('settingsBrandColour').value = appState.branding.brandColour;
  document.getElementById('settingsBrandLogo').value = appState.branding.brandLogo;
}

export function saveBranding() {
  appState.branding.businessName = document.getElementById('settingsBusinessName').value.trim() || 'Loyalty-4-All';
  appState.branding.brandColour = document.getElementById('settingsBrandColour').value || '#2e7d32';
  appState.branding.brandLogo = document.getElementById('settingsBrandLogo').value.trim();
  localStorage.setItem(storageKeys.branding, JSON.stringify(appState.branding));
  applyBranding();
  return true;
}
