import { CanvasTexture, SRGBColorSpace } from 'three';

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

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

/** Large soft glow for the warm lantern light behind the scene. */
export const glowTexture = () =>
  canvasTexture(128, 128, (g) => {
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.3, 'rgba(255,255,255,0.4)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
  });

/** Grainy rice: off-white with small grains. */
export const riceTexture = () =>
  canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#f4efe4';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.95)' : 'rgba(205,195,175,0.7)';
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h, 4, 2, Math.random() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  });

/** Fish slice: light base with paler fat lines, tinted per instance. */
export const fishTexture = () =>
  canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#d9d9d9';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 5;
    for (let i = -h; i < w + h; i += 22) {
      g.beginPath();
      g.moveTo(i, 0);
      g.quadraticCurveTo(i + 30, h / 2, i - 10, h);
      g.stroke();
    }
  });

/** Nori: dark green with a subtle crinkle. */
export const noriTexture = () =>
  canvasTexture(128, 64, (g, w, h) => {
    g.fillStyle = '#17231a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${40 + Math.random() * 30},${60 + Math.random() * 30},${40 + Math.random() * 20},0.35)`;
      g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 8, 1 + Math.random() * 2);
    }
  });
