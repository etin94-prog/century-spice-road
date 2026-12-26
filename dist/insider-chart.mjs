// Real-time Candlestick + Volume Histogram CRT Renderer (Insider Trading 1:1 Style)
export function formatPrice(p) {
  if (!Number.isFinite(p)) return '$0.00';
  if (p >= 1e6) return '$' + (p / 1e6).toFixed(2) + 'M';
  if (p >= 1e4) return '$' + (p / 1e3).toFixed(1) + 'K';
  if (p >= 1) return '$' + p.toFixed(2);
  if (p >= 0.01) return '$' + p.toFixed(3);
  return '$' + p.toFixed(5);
}

export function formatMoney(n) {
  if (!Number.isFinite(n)) return '$0';
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (a >= 1e9) return sign + '$' + (a / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return sign + '$' + (a / 1e6).toFixed(2) + 'M';
  return sign + '$' + Math.round(a).toLocaleString('en-US');
}

export function renderCandlestickChart(canvas, { openPrice, currentPrice, ticks = [], priceHistory = [], activeIndex = -1, mode = 'trade' }) {
  if (!canvas) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(220, Math.floor(rect.width || 600));
  const h = Math.max(100, Math.floor(rect.height || 200));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Pitch-black CRT monitor background
  ctx.fillStyle = '#040a07';
  ctx.fillRect(0, 0, w, h);

  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0, 255, 136, 0.025)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  const padL = 12, padR = 56, padT = 16, padB = 14;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  // Vertical crisp gridlines (exact Insider Trading style)
  ctx.strokeStyle = 'rgba(180, 255, 215, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const x = Math.round(padL + (cw * i) / 4) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + ch);
    ctx.stroke();
  }
  // Faint horizontal baseline grid
  ctx.strokeStyle = 'rgba(0, 255, 136, 0.11)';
  for (let i = 0; i <= 3; i++) {
    const y = Math.round(padT + (ch * i) / 3) + 0.5;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
  }

  // Build candles
  let candles = [];
  if (ticks.length > 0) {
    candles = ticks;
  } else {
    const hist = priceHistory.slice(-14);
    for (let i = 0; i < hist.length; i++) {
      const o = i === 0 ? hist[0] : hist[i - 1];
      const c = hist[i];
      candles.push({
        open: o, close: c,
        high: Math.max(o, c), low: Math.min(o, c),
        combo: false, pct: o > 0 ? ((c - o) / o) * 100 : 0,
      });
    }
  }

  let minP = openPrice;
  let maxP = openPrice;
  let maxAbsPct = 1;
  for (const t of candles) {
    if (t.low < minP) minP = t.low;
    if (t.high > maxP) maxP = t.high;
    const ap = Math.abs(t.pct || 0);
    if (ap > maxAbsPct) maxAbsPct = ap;
  }
  if (currentPrice < minP) minP = currentPrice;
  if (currentPrice > maxP) maxP = currentPrice;
  const span = Math.max(maxP - minP, Math.max(openPrice * 0.08, 0.001));
  const lo = Math.max(0, minP - span * 0.18);
  const hi = maxP + span * 0.16;
  const yOf = (val) => padT + ch - ((val - lo) / Math.max(1e-9, hi - lo)) * ch;

  // Dashed Open reference line
  const openY = Math.round(yOf(openPrice)) + 0.5;
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = mode === 'short' ? 'rgba(255, 196, 0, 0.7)' : 'rgba(0, 255, 136, 0.45)';
  ctx.beginPath();
  ctx.moveTo(padL, openY);
  ctx.lineTo(w - padR, openY);
  ctx.stroke();
  ctx.restore();

  // Volume histogram bars along bottom (signature visual from YouTube frames!)
  const count = Math.max(10, candles.length);
  const step = cw / count;
  const bodyW = Math.max(5, Math.min(20, Math.floor(step * 0.58)));

  for (let i = 0; i < candles.length; i++) {
    const t = candles[i];
    const cx = Math.round(padL + step * (i + 0.5));
    const volRatio = Math.min(1, (Math.abs(t.pct || 0) + 0.8) / (maxAbsPct + 1));
    const vh = Math.max(6, Math.round(ch * 0.38 * volRatio));
    ctx.fillStyle = t.combo ? 'rgba(255, 224, 64, 0.24)' : 'rgba(180, 195, 185, 0.18)';
    ctx.fillRect(cx - Math.floor(bodyW / 2), padT + ch - vh, bodyW, vh);
  }

  // Draw glowing neon-green / crimson candlesticks
  for (let i = 0; i < candles.length; i++) {
    const t = candles[i];
    const cx = Math.round(padL + step * (i + 0.5));
    const yO = yOf(t.open);
    const yC = yOf(t.close);
    const yH = yOf(t.high);
    const yL = yOf(t.low);
    const up = t.close >= t.open;
    const isActive = i === activeIndex;

    if (t.combo) {
      ctx.fillStyle = up ? 'rgba(0, 255, 120, 0.14)' : 'rgba(255, 50, 50, 0.14)';
      ctx.fillRect(cx - step * 0.46, padT, step * 0.92, ch);
    }

    // Wick
    ctx.strokeStyle = isActive ? '#fff8b0' : (up ? '#4cff9a' : '#ff5555');
    ctx.lineWidth = isActive ? 2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, yH);
    ctx.lineTo(cx, yL);
    ctx.stroke();

    // Body with crisp CRT glow on active candle
    const top = Math.min(yO, yC);
    const bh = Math.max(4, Math.abs(yC - yO));
    ctx.fillStyle = up ? '#00ff66' : '#ff2f3f';
    if (isActive) {
      ctx.save();
      ctx.shadowColor = up ? '#00ff88' : '#ff3344';
      ctx.shadowBlur = 12;
      ctx.fillRect(cx - Math.floor(bodyW / 2), top, bodyW, bh);
      ctx.restore();
    } else {
      ctx.fillRect(cx - Math.floor(bodyW / 2), top, bodyW, bh);
    }
    ctx.strokeStyle = isActive ? '#fff' : (up ? '#009944' : '#88111b');
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - Math.floor(bodyW / 2) + 0.5, top + 0.5, bodyW - 1, bh - 1);

    // Floating % tag above active / notable candles
    if (isActive || (ticks.length > 0 && Math.abs(t.pct || 0) >= 3)) {
      const pTxt = `${(t.pct || 0) >= 0 ? '+' : ''}${Math.round(t.pct || 0)}%`;
      ctx.font = 'bold 10px ui-monospace, Consolas, monospace';
      ctx.fillStyle = isActive ? '#fef08a' : (up ? '#6dff9b' : '#ff7b85');
      ctx.textAlign = 'center';
      ctx.fillText(pTxt, cx, Math.max(10, top - 7));
    }
  }

  // Right price labels
  ctx.fillStyle = 'rgba(0, 255, 136, 0.72)';
  ctx.font = '9.5px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 3; i++) {
    const v = hi - ((hi - lo) * i) / 3;
    const y = padT + (ch * i) / 3;
    ctx.fillText(formatPrice(v), w - padR + 4, y);
  }

  // Current live price laser line + pill tag
  const curY = Math.max(padT + 8, Math.min(padT + ch - 8, yOf(currentPrice)));
  const isUp = currentPrice >= openPrice;
  ctx.save();
  ctx.setLineDash([2, 3]);
  ctx.strokeStyle = isUp ? 'rgba(0, 255, 136, 0.55)' : 'rgba(255, 75, 92, 0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, Math.round(curY) + 0.5);
  ctx.lineTo(w - padR, Math.round(curY) + 0.5);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = isUp ? '#00b84f' : '#c72230';
  ctx.fillRect(w - padR + 2, curY - 8, padR - 4, 16);
  ctx.fillStyle = isUp ? '#04140a' : '#fff';
  ctx.font = 'bold 9.5px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(formatPrice(currentPrice), w - padR + 4, curY);
}
