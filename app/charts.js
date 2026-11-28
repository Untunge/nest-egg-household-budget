// Nest Egg — small canvas charts, drawn with the 2D canvas API only.
// No chart library: two focused helpers, one donut and one bar chart,
// each sized for its container and redrawn when the data changes.

export function drawDonut(canvas, slices) {
  const ctx = canvas.getContext('2d');
  const width = canvas.clientWidth || 320;
  const height = canvas.clientHeight || 240;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  ctx.clearRect(0, 0, width, height);

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;

  if (total <= 0) {
    ctx.fillStyle = '#8a8a7a';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }

  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }

  // Punch the hole and label the middle.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  ctx.fillStyle = '#22302a';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#5d6b63';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 18);
}

export function drawBars(canvas, rows) {
  // rows: [{ label, income, spent }]
  const ctx = canvas.getContext('2d');
  const width = canvas.clientWidth || 640;
  const height = canvas.clientHeight || 260;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  ctx.clearRect(0, 0, width, height);

  const padLeft = 48;
  const padBottom = 26;
  const padTop = 12;
  const plotWidth = width - padLeft - 12;
  const plotHeight = height - padTop - padBottom;
  const maxValue = Math.max(1, ...rows.flatMap((r) => [r.income, r.spent]));
  const niceMax = Math.ceil(maxValue / 1000) * 1000;

  // Gridlines and value labels.
  ctx.strokeStyle = '#e3e6df';
  ctx.fillStyle = '#6d7a71';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let step = 0; step <= 4; step += 1) {
    const value = (niceMax / 4) * step;
    const y = padTop + plotHeight - (plotHeight * value) / niceMax;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 12, y);
    ctx.stroke();
    ctx.fillText('$' + (value / 1000).toFixed(0) + 'k', padLeft - 6, y + 4);
  }

  const groupWidth = plotWidth / rows.length;
  const barWidth = Math.min(22, (groupWidth - 18) / 2);
  ctx.textAlign = 'center';
  rows.forEach((row, i) => {
    const groupX = padLeft + i * groupWidth + groupWidth / 2;
    const incomeHeight = (plotHeight * row.income) / niceMax;
    const spentHeight = (plotHeight * row.spent) / niceMax;
    ctx.fillStyle = '#2f6f5e';
    ctx.fillRect(groupX - barWidth - 2, padTop + plotHeight - incomeHeight, barWidth, incomeHeight);
    ctx.fillStyle = '#c98a2e';
    ctx.fillRect(groupX + 2, padTop + plotHeight - spentHeight, barWidth, spentHeight);
    ctx.fillStyle = '#5d6b63';
    ctx.fillText(row.label, groupX, height - 8);
  });
}
