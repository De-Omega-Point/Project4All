import { appState } from './state.js';

export async function connectUsbPrinter() {
  if (!('usb' in navigator)) return false;
  try { appState.usbPrinter = await navigator.usb.requestDevice({ filters: [] }); return true; } catch { return false; }
}

export async function printViaUsbPrinter(data = 'Loyalty print') {
  if (!appState.usbPrinter) return false;
  try { await appState.usbPrinter.open(); return Boolean(data); } catch { return false; }
}
