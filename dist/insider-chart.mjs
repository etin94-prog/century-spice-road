// Real-time Candlestick Chart Renderer for Insider Trading (Terminal CRT Style)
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
  const h = Math.max(110, Math.floor(rect.height || 220));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Deep dark trading terminal CRT background
  ctx.fillStyle = '#080b12';
  ctx.fillRect(0, 0, w, h);

  const padL = 10, padR = 64, padT = 22, padB = 18;
  const cw = w - padL - padR;
  const ch = h - padT - padB;

  // Gridlines (subtle terminal green-slate)
  ctx.strokeStyle = 'rgba(54, 78, 108, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = Math.round(padT + (ch * i) / 4) + 0.5;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
  }
  for (let i = 0; i <= 10; i++) {
    const x = Math.round(padL + (cw * i) / 10) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + ch);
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
  const lo = Math.max(0, minP - span * 0.16);
  const hi = maxP + span * 0.16;
  const yOf = (val) => padT + ch - ((val - lo) / Math.max(1e-9, hi - lo)) * ch;

  // Right Y-axis price labels (like TradingView / Insider Trading)
  ctx.fillStyle = '#7388a8';
  ctx.font = '10.5px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = hi - ((hi - lo) * i) / 4;
    const y = padT + (ch * i) / 4;
    ctx.fillText(formatPrice(v), w - padR + 6, y);
  }

  // Dashed Open / Entry reference line
  const openY = Math.round(yOf(openPrice)) + 0.5;
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = mode === 'short' ? 'rgba(245, 194, 56, 0.72)' : 'rgba(94, 214, 255, 0.58)';
  ctx.beginPath();
  ctx.moveTo(padL, openY);
  ctx.lineTo(w - padR, openY);
  ctx.stroke();
  ctx.restore();

  // Draw candlesticks
  const count = Math.max(10, candles.length);
  const step = cw / count;
  const bodyW = Math.max(6, Math.min(26, Math.floor(step * 0.62)));

  for (let i = 0; i < candles.length; i++) {
    const t = candles[i];
    const cx = Math.round(padL + step * (i + 0.5));
    const yO = yOf(t.open);
    const yC = yOf(t.close);
    const yH = yOf(t.high);
    const yL = yOf(t.low);
    const up = t.close >= t.open;
    const isActive = i === activeIndex;

    // Combo column glow
    if (t.combo) {
      ctx.fillStyle = up ? 'rgba(38, 212, 112, 0.16)' : 'rgba(240, 72, 72, 0.16)';
      ctx.fillRect(cx - step * 0.45, padT, step * 0.9, ch);
    }

    // Wick
    ctx.strokeStyle = isActive ? '#fff8c4' : (up ? '#7ff0a9' : '#ff9898');
    ctx.lineWidth = isActive ? 2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, yH);
    ctx.lineTo(cx, yL);
    ctx.stroke();

    // Body
    const top = Math.min(yO, yC);
    const bh = Math.max(3, Math.abs(yC - yO));
    ctx.fillStyle = up ? '#22d06a' : '#ef4444';
    ctx.fillRect(cx - Math.floor(bodyW / 2), top, bodyW, bh);

    // Highlight bevel + crisp border
    ctx.strokeStyle = isActive ? '#fef08a' : (up ? '#116d36' : '#8b1a1a');
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.strokeRect(cx - Math.floor(bodyW / 2) + 0.5, top + 0.5, bodyW - 1, bh - 1);

    // Floating % delta label on active tick or big candle
    if (isActive || (ticks.length > 0 && Math.abs(t.pct || 0) >= 3)) {
      const pTxt = `${(t.pct || 0) >= 0 ? '+' : ''}${Math.round(t.pct || 0)}%`;
      ctx.font = isActive ? 'bold 11px ui-monospace, Consolas, monospace' : 'bold 9.5px ui-monospace, Consolas, monospace';
      ctx.fillStyle = isActive ? '#fef08a' : (up ? '#86efac' : '#fca5a5');
      ctx.textAlign = 'center';
      ctx.fillText(pTxt, cx, Math.max(10, Math.min(padT + ch - 4, top - 8)));
    }
  }

  // Right-edge live current price tag pill
  const curY = Math.max(padT + 8, Math.min(padT + ch - 8, yOf(currentPrice)));
  const isUp = currentPrice >= openPrice;
  ctx.fillStyle = isUp ? '#18964b' : '#c02d2d';
  ctx.fillRect(w - padR + 2, curY - 9, padR - 4, 18);
  ctx.strokeStyle = isUp ? '#7ff0a9' : '#fca5a5';
  ctx.lineWidth = 1;
  ctx.strokeRect(w - padR + 2.5, curY - 8.5, padR - 5, 17);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(formatPrice(currentPrice), w - padR + 5, curY);

  // Subtle top-left readout
  const deltaPct = openPrice > 0 ? ((currentPrice - openPrice) / openPrice) * 100 : 0;
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 11px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`OPEN ${formatPrice(openPrice)}  →  ${formatPrice(currentPrice)}  (${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%)`, padL + 4, 5);
}
