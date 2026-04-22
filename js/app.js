import { loadCampaignTemplate, prepareCampaign, sendCampaignViaEmail, sendCampaignViaSms, copyCampaignText } from './campaigns.js';
import { batchPrintA4, emailCardImage, exportCardPng, renderCardPreviewForCustomer } from './cards.js';
import { createReminder, deleteSelectedCustomer, renderCrmList, resetCrmForm, saveCustomerFromForm } from './crm.js';
import { applyBranding, loadBranding, saveBranding } from './branding.js';
import { connectUsbPrinter, printViaUsbPrinter } from './printing.js';
import { renderQrIntoCanvas } from './qr.js';
import { addNote, addVisit, handleScan, redeemReward, triggerReward } from './rewards.js';
import { startCameraScanner, stopCameraScanner } from './scanner.js';
import { addActivity, appState, defaultSeedIfEmpty, findCustomerByToken, loadData, saveData } from './state.js';
import { buildNav, renderAll, setCurrentCustomer, toast, autoClearCounter } from './ui.js';
import { runInternalSelfTest } from './tests.js';

function exportData() {
  const blob = new Blob([JSON.stringify({ data: appState.customers, activity: appState.activity, branding: appState.branding }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'loyalty4all-backup.json'; a.click();
}

function importData() {
  const input = document.createElement('input'); input.type = 'file'; input.accept = '.json,application/json';
  input.onchange = async () => {
    const file = input.files?.[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      appState.customers = Array.isArray(parsed.data) ? parsed.data : [];
      appState.activity = Array.isArray(parsed.activity) ? parsed.activity : [];
      if (parsed.branding) appState.branding = { ...appState.branding, ...parsed.branding };
      saveData(); localStorage.setItem('loyalty4all.branding.v3', JSON.stringify(appState.branding)); applyBranding(); renderAll();
    } catch {}
  };
  input.click();
}

function bindEvents() {
  document.getElementById('btnHandleScan').addEventListener('click', () => {
    const c = handleScan();
    if (!c) { toast('No customer matched that token.'); return; }
    setCurrentCustomer(c); toast(`Loaded ${c.name}.`);
  });
  document.getElementById('btnManualLookup').addEventListener('click', () => {
    const c = findCustomerByToken(document.getElementById('manualLookup').value);
    if (!c) { toast('No customer matched that token.'); return; }
    setCurrentCustomer(c); toast(`Loaded ${c.name}.`);
  });
  document.getElementById('btnCameraScan').addEventListener('click', async () => {
    const result = await startCameraScanner();
    toast(result.ok ? 'Camera connected.' : 'Camera unavailable. Check the camera panel for details.');
  });
  document.getElementById('btnStopCameraScan').addEventListener('click', () => { stopCameraScanner(); toast('Camera stopped.'); });
  document.getElementById('btnCheckIn').addEventListener('click', () => { if (addVisit()) { renderAll(); toast('Visit checked in.'); autoClearCounter(); } else toast('Select a customer first.'); });
  document.getElementById('btnManualReward').addEventListener('click', () => { if (triggerReward()) { renderAll(); toast('Reward added.'); autoClearCounter(); } else toast('Select a customer first.'); });
  document.getElementById('btnAddNote').addEventListener('click', () => { if (addNote()) { document.getElementById('counterNote').value=''; renderAll(); toast('Note saved.'); autoClearCounter(); } else toast('Select customer and write a note.'); });
  document.getElementById('btnRedeemReward').addEventListener('click', () => {
    if (redeemReward()) { document.getElementById('redeemDesc').value=''; renderAll(); toast('Redemption logged.'); }
    else toast('Select customer and add redemption description.');
  });

  document.getElementById('btnSaveCustomer').addEventListener('click', () => { if (saveCustomerFromForm()) { renderAll(); toast('Customer saved.'); } else toast('Customer name is required.'); });
  document.getElementById('btnDeleteCustomer').addEventListener('click', () => { if (deleteSelectedCustomer()) { renderAll(); toast('Customer deleted.'); } else toast('Select customer first.'); });
  document.getElementById('btnResetCustomer').addEventListener('click', resetCrmForm);
  document.getElementById('btnAddReminder').addEventListener('click', () => { if (createReminder()) { renderAll(); toast('Reminder created.'); } else toast('Select customer and add reminder date.'); });
  document.getElementById('crmSearch').addEventListener('input', renderCrmList);

  document.getElementById('btnRenderCard').addEventListener('click', () => renderCardPreviewForCustomer());
  document.getElementById('btnExportCardPng').addEventListener('click', exportCardPng);
  document.getElementById('btnPrintCard').addEventListener('click', () => window.print());
  document.getElementById('btnEmailCard').addEventListener('click', emailCardImage);
  document.getElementById('btnBatchPrintA4').addEventListener('click', batchPrintA4);

  document.getElementById('btnGenerateQr').addEventListener('click', () => {
    const text = `${document.getElementById('qrType').value}:${document.getElementById('qrText').value.trim()}`;
    const ok = renderQrIntoCanvas(text); document.getElementById('qrNotice').textContent = ok ? 'QR rendered.' : 'Could not render QR.';
  });

  document.getElementById('btnLoadTemplate').addEventListener('click', () => { loadCampaignTemplate(); toast('Template loaded.'); });
  document.getElementById('btnPrepareCampaign').addEventListener('click', () => { const p = prepareCampaign(); toast(p ? `Prepared for ${p.recipients.length} customer(s).` : 'Message is required.'); });
  document.getElementById('btnSendEmail').addEventListener('click', () => toast(sendCampaignViaEmail() ? 'Opening email app.' : 'No email recipients found.'));
  document.getElementById('btnSendSms').addEventListener('click', () => toast(sendCampaignViaSms() ? 'Opening SMS app.' : 'No SMS recipients found.'));
  document.getElementById('btnCopyText').addEventListener('click', async () => toast(await copyCampaignText() ? 'Campaign text copied.' : 'Nothing to copy.'));

  document.getElementById('btnSaveBranding').addEventListener('click', () => { saveBranding(); toast('Branding saved.'); });
  document.getElementById('settingsBrandColour').addEventListener('input', () => { appState.branding.brandColour = document.getElementById('settingsBrandColour').value; applyBranding(); });
  document.getElementById('btnExportData').addEventListener('click', exportData);
  document.getElementById('btnImportData').addEventListener('click', importData);
  document.getElementById('btnConnectUsbPrinter').addEventListener('click', async () => document.getElementById('printNotice').textContent = await connectUsbPrinter() ? 'USB printer connected.' : 'USB printer unavailable.');
  document.getElementById('btnPrintViaUsb').addEventListener('click', async () => document.getElementById('printNotice').textContent = await printViaUsbPrinter('Customer loyalty print') ? 'USB print simulated.' : 'USB print failed.');
  document.getElementById('btnRunSelfTest').addEventListener('click', runInternalSelfTest);
}

function init() {
  buildNav(); loadData(); loadBranding(); defaultSeedIfEmpty(); loadCampaignTemplate('welcome'); bindEvents(); renderAll();
  window.addEventListener('beforeunload', stopCameraScanner);
}

init();
