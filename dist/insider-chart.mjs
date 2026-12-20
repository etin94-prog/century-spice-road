// Real-time Candlestick Chart Renderer for Insider Trading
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
  const w = Math.max(240, Math.floor(rect.width || 600));
  const h = Math.max(110, Math.floor(rect.height || 180));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Dark Wall Street terminal background
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal & vertical terminal grid
  const padL = 56, padR = 14, padT = 14, padB = 18;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  ctx.strokeStyle = 'rgba(72, 98, 140, 0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = Math.round(padT + (ch * i) / 4) + 0.5;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
  }

  // Build candle list: either live ticks (during/after day run) or recent price history preview
  let candles = [];
  if (ticks.length > 0) {
    candles = ticks;
  } else {
    const hist = priceHistory.slice(-14);
    for (let i = 0; i < hist.length; i++) {
      const o = i === 0 ? hist[0] : hist[i - 1];
      const c = hist[i];
      candles.push({ open: o, close: c, high: Math.max(o, c), low: Math.min(o, c), combo: false, pct: o > 0 ? ((c - o) / o) * 100 : 0 });
    }
  }

  let minP = openPrice;
  let maxP = openPrice;
  for (const t of candles) {
    if (t.low < minP) minP = t.low;
    if (t.high > maxP) maxP = t.high;
  }
  if (currentPrice < minP) minP = currentPrice;
  if (currentPrice > maxP) maxP = currentPrice;
  const span = Math.max(maxP - minP, Math.max(openPrice * 0.08, 0.001));
  const lo = Math.max(0, minP - span * 0.14);
  const hi = maxP + span * 0.14;
  const yOf = (val) => padT + ch - ((val - lo) / Math.max(1e-9, hi - lo)) * ch;

  // Y-axis price labels
  ctx.fillStyle = '#7f93b2';
  ctx.font = '11px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = hi - ((hi - lo) * i) / 4;
    const y = padT + (ch * i) / 4;
    ctx.fillText(formatPrice(v), padL - 6, y);
  }

  // Dashed Open / Entry price line
  const openY = Math.round(yOf(openPrice)) + 0.5;
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = mode === 'short' ? 'rgba(241, 196, 15, 0.7)' : 'rgba(120, 210, 255, 0.55)';
  ctx.beginPath();
  ctx.moveTo(padL, openY);
  ctx.lineTo(w - padR, openY);
  ctx.stroke();
  ctx.restore();

  // Draw candlesticks
  const count = Math.max(10, candles.length);
  const step = cw / count;
  const bodyW = Math.max(4, Math.min(18, Math.floor(step * 0.62)));

  for (let i = 0; i < candles.length; i++) {
    const t = candles[i];
    const cx = Math.round(padL + step * (i + 0.5));
    const yO = yOf(t.open);
    const yC = yOf(t.close);
    const yH = yOf(t.high);
    const yL = yOf(t.low);
    const up = t.close >= t.open;
    const isActive = i === activeIndex;

    // Combo glow column behind candle
    if (t.combo) {
      ctx.fillStyle = up ? 'rgba(46, 204, 113, 0.14)' : 'rgba(231, 76, 60, 0.14)';
      ctx.fillRect(cx - step * 0.45, padT, step * 0.9, ch);
    }

    // Wick
    ctx.strokeStyle = up ? '#2ecc71' : '#e74c3c';
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + 0.5, yH);
    ctx.lineTo(cx + 0.5, yL);
    ctx.stroke();

    // Body
    const top = Math.min(yO, yC);
    const bh = Math.max(2, Math.abs(yC - yO));
    ctx.fillStyle = up ? (isActive ? '#6fffa8' : '#2ecc71') : (isActive ? '#ff8b7b' : '#e74c3c');
    ctx.fillRect(Math.round(cx - bodyW / 2), Math.round(top), bodyW, Math.round(bh));

    if (isActive) {
      ctx.strokeStyle = '#fff4b8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.round(cx - bodyW / 2) - 1, Math.round(top) - 1, bodyW + 2, Math.round(bh) + 2);
    }
  }

  // Current price tag on right edge
  const curY = Math.max(padT + 8, Math.min(h - padB - 8, yOf(currentPrice)));
  ctx.fillStyle = currentPrice >= openPrice ? '#1d7a46' : '#a8222a';
  ctx.fillRect(padL, Math.round(curY) - 0.5, cw, 1);
  ctx.fillStyle = '#e8f1ff';
  ctx.font = 'bold 11px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`OPEN ${formatPrice(openPrice)}  →  NOW ${formatPrice(currentPrice)}`, padL + 6, padT + 8);
}
