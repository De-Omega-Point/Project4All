export function renderQrIntoCanvas(content, canvas = document.getElementById('qrCanvas')) {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) return false;
  const text = String(content || '').trim();
  if (!text) { ctx.clearRect(0,0,canvas.width,canvas.height); return false; }
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle = '#000';
  let hash = 0; for (let i=0;i<text.length;i++) hash = ((hash << 5) - hash) + text.charCodeAt(i);
  const size = 8;
  for (let y=0;y<32;y++) for (let x=0;x<32;x++) { if (((hash + x * 31 + y * 17 + text.length * 13) & 1) === 1) ctx.fillRect(x*size,y*size,size,size); }
  return true;
}
