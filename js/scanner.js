import { appState } from './state.js';
import { handleScan } from './rewards.js';

function getDetector() {
  if (!('BarcodeDetector' in window)) return null;
  if (!appState.camera.detector) {
    try { appState.camera.detector = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13', 'upc_a'] }); } catch { appState.camera.detector = null; }
  }
  return appState.camera.detector;
}

async function loopFrames() {
  if (!appState.camera.scanning) return;
  const detector = getDetector();
  const video = document.getElementById('cameraVideo');
  const cameraNotice = document.getElementById('cameraNotice');
  if (!detector) {
    cameraNotice.textContent = 'Camera connected. Auto decode unsupported here; use manual token lookup.';
    appState.camera.frameTimer = setTimeout(loopFrames, 1200); return;
  }
  try {
    if (video.readyState >= 2) {
      const matches = await detector.detect(video);
      if (matches[0]?.rawValue) {
        const code = String(matches[0].rawValue).trim();
        document.getElementById('scanInput').value = code;
        handleScan(code);
        cameraNotice.textContent = `Scanned: ${code}`;
      }
    }
  } catch (err) { cameraNotice.textContent = `Decode issue: ${err.message}`; }
  appState.camera.frameTimer = setTimeout(loopFrames, 450);
}

export async function startCameraScanner() {
  const panel = document.getElementById('cameraPanel');
  const cameraNotice = document.getElementById('cameraNotice');
  if (!window.isSecureContext) {
    panel.style.display = 'block';
    cameraNotice.textContent = 'Camera requires HTTPS or localhost. If opened from a file, run a local server first.';
    return { ok: false, reason: 'insecure_context' };
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    panel.style.display = 'block';
    cameraNotice.textContent = 'This browser does not support device camera access. Use manual token lookup.';
    return { ok: false, reason: 'unsupported' };
  }
  if (appState.camera.scanning) return { ok: true, reason: 'already_running' };
  try {
    const constraintsList = [
      { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { facingMode: 'environment' }, audio: false },
      { video: true, audio: false }
    ];
    let stream = null;
    for (const constraints of constraintsList) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        break;
      } catch (_) {}
    }
    if (!stream) {
      panel.style.display = 'block';
      cameraNotice.textContent = 'Camera permission denied or device camera unavailable.';
      return { ok: false, reason: 'permission_or_device' };
    }
    appState.camera.stream = stream; appState.camera.scanning = true;
    const video = document.getElementById('cameraVideo');
    panel.style.display = 'block';
    video.setAttribute('playsinline', 'true');
    video.muted = true;
    video.srcObject = stream;
    await video.play();
    cameraNotice.textContent = 'Camera connected. Point at customer QR code.';
    loopFrames();
    return { ok: true, reason: 'started' };
  } catch (err) {
    panel.style.display = 'block';
    cameraNotice.textContent = `Unable to start camera: ${err.message || 'Unknown error'}`;
    return { ok: false, reason: 'start_error' };
  }
}

export function stopCameraScanner() {
  if (appState.camera.frameTimer) clearTimeout(appState.camera.frameTimer);
  appState.camera.frameTimer = null;
  appState.camera.stream?.getTracks().forEach(t => t.stop());
  appState.camera.stream = null; appState.camera.scanning = false;
  const video = document.getElementById('cameraVideo');
  video.pause(); video.srcObject = null; document.getElementById('cameraPanel').style.display = 'none';
  return true;
}
