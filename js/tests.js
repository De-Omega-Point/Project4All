import { generateAlerts } from './alerts.js';
import { prepareCampaign, loadCampaignTemplate } from './campaigns.js';
import { renderCardPreviewForCustomer } from './cards.js';
import { createReminder } from './crm.js';
import { connectUsbPrinter, printViaUsbPrinter } from './printing.js';
import { renderQrIntoCanvas } from './qr.js';
import { addNote, addVisit, handleScan, redeemReward, triggerReward } from './rewards.js';
import { appState } from './state.js';
import { saveBranding } from './branding.js';
import { startCameraScanner, stopCameraScanner } from './scanner.js';

export function runInternalSelfTest() {
  const c = appState.customers[0];
  const out = [];
  const tests = [
    ['addVisit', () => addVisit(c.id)], ['addNote', () => addNote('Self-test note', c.id)], ['triggerReward', () => triggerReward(c.id)],
    ['redeemReward', () => redeemReward('Free biscuit', c.id)], ['handleScan', () => Boolean(handleScan(c.token))],
    ['renderCardPreviewForCustomer', () => renderCardPreviewForCustomer(c.id)], ['renderQrIntoCanvas', () => renderQrIntoCanvas('selftest:data')],
    ['prepareCampaign', () => { document.getElementById('campaignText').value = 'Hello {{name}}'; return Boolean(prepareCampaign()); }],
    ['loadCampaignTemplate', () => Boolean(loadCampaignTemplate('welcome'))], ['saveBranding', () => saveBranding()],
    ['reminder creation', () => { appState.selectedCrmCustomerId = c.id; document.getElementById('crmReminderDate').value = new Date().toISOString().slice(0,10); document.getElementById('crmReminderNote').value = 'Call back'; return createReminder(); }],
    ['alert generation', () => Array.isArray(generateAlerts())],
    ['startCameraScanner', async () => !navigator.mediaDevices?.getUserMedia || (await startCameraScanner()).ok], ['stopCameraScanner', () => stopCameraScanner()],
    ['connectUsbPrinter', async () => !('usb' in navigator) || await connectUsbPrinter()], ['printViaUsbPrinter', async () => !('usb' in navigator) || await printViaUsbPrinter('Self-test')]
  ];
  (async () => {
    for (const [name, fn] of tests) {
      try { out.push(`${name}: ${(await fn()) ? 'PASS' : 'WARN/FAIL'}`); } catch (err) { out.push(`${name}: FAIL (${err.message})`); }
    }
    document.getElementById('selfTestOutput').textContent = out.join('\n');
  })();
  return out;
}
