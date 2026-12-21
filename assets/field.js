// A deterministic illustration of a smooth response surface and sample points.
// Its coordinates are illustrative, not measurements from a study.
(() => {
  const canvas = document.getElementById('inference-field');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = 920, height = 590, rows = 72, cols = 140;
  const { exp, sin, cos, PI } = Math;
  const peak = (x, y) => exp(-(x * x + y * y));

  // Each row is a slice through a mixture of smooth, overlapping peaks.
  function surface(x, y) {
    const z = 227 * peak((x - .53 + .13 * (y - .42)) / .145, (y - .4) / .285)
      + 116 * peak((x - .23) / .16, (y - .7) / .24)
      + 140 * peak((x - .88) / .18, (y - .68) / .29)
      - 54 * peak((x - .65) / .18, (y - .77) / .16)
      + 18 * sin(10 * x + y * 5) + 12 * cos(11 * y - 7 * x);
    return {
      x: x * 870 + (y - .52) * 216 + 22,
      y: 220 + y * 307 - x * 76 - z,
      z
    };
  }

  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * PI);
    ctx.fill();
  }

  function draw() {
    const ratio = Math.min(2.5, window.devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h) return;
    canvas.width = w;
    canvas.height = h;
    ctx.scale(w / width, h / height);
    let seed = 4421;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    // Offset grid of sample sites in the background.
    for (let i = 0; i < 55; i++) {
      for (let j = 0; j < 30; j++) {
        const x = i * 17 + 6, y = j * 17 + 36;
        dot(x, y, 1, 'rgba(144,224,220,' + .24 * peak((x - 505) / 327, (y - 270) / 244) + ')');
      }
    }

    for (let j = 0; j < 1500; j++) {
      const p = surface(random(), random());
      const dy = (random() + random() - 1.35) * 198;
      dot(p.x, p.y + dy, random() * 1.55 + .4,
        j % 9 === 0 ? 'rgba(255,205,127,.73)' : 'rgba(139,227,222,' + (.1 + random() * .66) + ')');
    }

    const lines = ctx.createLinearGradient(38, 266, 900, 167);
    lines.addColorStop(0, '#1c858c');
    lines.addColorStop(.3, '#73ddd4');
    lines.addColorStop(.48, '#c7fff1');
    lines.addColorStop(.7, '#49babb');
    lines.addColorStop(1, '#75d7c9');

    let previous;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      const row = Array.from({length: cols + 1}, (_, i) => surface(i / cols, t));
      ctx.beginPath();
      row.forEach(p => ctx.lineTo(p.x, p.y));
      if (previous) {
        for (let i = cols; i >= 0; i--) ctx.lineTo(previous[i].x, previous[i].y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(6,48,62,.74)';
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i <= cols; i += 2) {
          ctx.moveTo(previous[i].x, previous[i].y);
          ctx.lineTo(row[i].x, row[i].y);
        }
        ctx.strokeStyle = 'rgba(123,221,213,.31)';
        ctx.lineWidth = .8;
        ctx.stroke();
      }

      ctx.beginPath();
      row.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.globalAlpha = .31 + .48 * sin(PI * t);
      ctx.strokeStyle = lines;
      ctx.lineWidth = 1.05;
      ctx.stroke();
      ctx.globalAlpha = 1;
      for (let i = j % 3; i < cols; i += 3) {
        const p = row[i];
        dot(p.x, p.y, .9 + random() * .65,
          'rgba(170,254,243,' + (.15 + random() * .58) + ')');
      }
      previous = row;
    }

    // Trace a cross section and show the scatter around it.
    const slice = x => surface(x, .56 + .17 * cos(8 * x - .4));
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const p = slice(i / 300);
      ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = '#ffd188';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    for (let i = 0; i < 620; i++) {
      const p = slice(random());
      const dy = (random() - random()) * 113;
      dot(p.x, p.y + dy, .6 + 1.5 * random(),
        'rgba(255,207,137,' + (.08 + .68 * random()) + ')');
    }
    for (const x of [.088, .22, .37, .456, .556, .636, .74, .85, .945]) {
      const p = slice(x);
      dot(p.x, p.y, 11, 'rgba(255,209,136,.19)');
      dot(p.x, p.y, 5.2, '#ffe6b8');
      dot(p.x, p.y, 3.6, '#efa848');
    }
  }

  new ResizeObserver(draw).observe(canvas);
})();
