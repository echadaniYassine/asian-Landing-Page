import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three';

function canvasTexture(w, h, draw, { color = true, repeat = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const rand = (a, b) => a + Math.random() * (b - a);

/** Soft round dot for the sesame-seed particles. */
export const dotTexture = () =>
  canvasTexture(64, 64, (g) => {
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.45, 'rgba(255,255,255,0.9)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
  });

/** Large soft glow, used for the contact shadow under the food. */
export const glowTexture = () =>
  canvasTexture(128, 128, (g) => {
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.3, 'rgba(255,255,255,0.4)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
  });

/**
 * Rice: many small, slightly translucent grains packed together.
 * The same grain layout is drawn twice: once in colour and once as a height map,
 * so the light catches every grain.
 */
export function riceTextures(size = 256) {
  const grains = [];
  for (let i = 0; i < size * 5; i++) grains.push([rand(0, size), rand(0, size), rand(3.2, 5), rand(1.8, 2.6), rand(0, Math.PI)]);
  const draw = (height) => (g, w, h) => {
    g.fillStyle = height ? '#2a2a2a' : '#d9d1c2';
    g.fillRect(0, 0, w, h);
    for (const [x, y, a, b, r] of grains) {
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const cx = x + dx;
        const cy = y + dy;
        if (cx < -8 || cx > w + 8 || cy < -8 || cy > h + 8) continue;
        const grd = g.createRadialGradient(cx - a * 0.3, cy - b * 0.3, 0, cx, cy, a);
        if (height) {
          grd.addColorStop(0, '#ffffff');
          grd.addColorStop(1, '#3a3a3a');
        } else {
          const l = rand(238, 252);
          grd.addColorStop(0, `rgb(${l},${l - 2},${l - 8})`);
          grd.addColorStop(1, `rgb(${l - 34},${l - 38},${l - 48})`);
        }
        g.fillStyle = grd;
        g.beginPath();
        g.ellipse(cx, cy, a, b, r, 0, Math.PI * 2);
        g.fill();
      }
    }
  };
  return {
    map: canvasTexture(size, size, draw(false), { repeat: true }),
    bump: canvasTexture(size, size, draw(true), { color: false, repeat: true }),
  };
}

/** Nori: very dark green, almost black, with fibres and lighter thin spots. */
export const noriTexture = () =>
  canvasTexture(
    256,
    128,
    (g, w, h) => {
      g.fillStyle = '#0f1610';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        const v = rand(0, 1);
        g.strokeStyle = v > 0.92 ? `rgba(70,92,58,${rand(0.25, 0.5)})` : `rgba(${rand(20, 40)},${rand(34, 52)},${rand(22, 34)},${rand(0.3, 0.6)})`;
        g.lineWidth = rand(0.4, 1.4);
        const x = rand(0, w);
        const y = rand(0, h);
        const a = rand(0, Math.PI);
        const len = rand(2, 9);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,0.25)';
      for (let i = 0; i < 40; i++) g.fillRect(rand(0, w), rand(0, h), rand(6, 20), rand(1, 3));
    },
    { repeat: true },
  );

/** Salmon: orange flesh with the pale, curved fat lines that make it read as fish. */
export const salmonTexture = () =>
  canvasTexture(
    256,
    256,
    (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, '#f07a45');
      grd.addColorStop(1, '#e2602f');
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
      for (let i = -h; i < w + h; i += rand(16, 26)) {
        g.strokeStyle = `rgba(255,228,205,${rand(0.55, 0.85)})`;
        g.lineWidth = rand(2.5, 5);
        g.beginPath();
        g.moveTo(i, 0);
        g.bezierCurveTo(i + 40, h * 0.3, i - 30, h * 0.7, i + 10, h);
        g.stroke();
      }
    },
    { repeat: true },
  );

/** Avocado: green with a yellow edge. Cucumber: pale centre with a dark skin. */
export const avocadoTexture = () =>
  canvasTexture(128, 128, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0, '#c7d36a');
    grd.addColorStop(0.75, '#9fbf4c');
    grd.addColorStop(1, '#4f7a2c');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });

export const cucumberTexture = () =>
  canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#2f5a24';
    g.fillRect(0, 0, w, h);
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.42);
    grd.addColorStop(0, '#e6efc8');
    grd.addColorStop(1, '#b9d38a');
    g.fillStyle = grd;
    g.beginPath();
    g.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2);
    g.fill();
  });

/** Wood with long grain lines, for the board, chopsticks and the bamboo mat. */
export function woodTextures(base = '#b07a45') {
  const lines = [];
  for (let y = 0; y < 256; y += rand(2, 6)) lines.push([y, rand(0.06, 0.22), rand(0.5, 2.2), rand(0, 6)]);
  const draw = (height) => (g, w, h) => {
    g.fillStyle = height ? '#808080' : base;
    g.fillRect(0, 0, w, h);
    for (const [y, a, lw, ph] of lines) {
      g.strokeStyle = height ? `rgba(0,0,0,${a * 1.5})` : `rgba(60,30,10,${a})`;
      g.lineWidth = lw;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 40 + ph) * 3);
      g.stroke();
    }
  };
  return {
    map: canvasTexture(256, 256, draw(false), { repeat: true }),
    bump: canvasTexture(256, 256, draw(true), { color: false, repeat: true }),
  };
}

/** Sakura petal: soft pink-white with a darker notch, alpha around the edge. */
export const petalTexture = () =>
  canvasTexture(64, 64, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h * 0.8, 0, w / 2, h * 0.55, w * 0.6);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(1, 'rgba(255,255,255,0.55)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });
