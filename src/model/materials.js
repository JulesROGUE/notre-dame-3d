import * as THREE from 'three';

// Vitrail de rose dessiné en code (2 versions : vu de jour depuis l'extérieur, éclairé de nuit).
function drawRose(kind, night) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const R = 256;
  const blue = night ? '#3d6bff' : '#1b2448';
  const red = night ? '#ff4a3d' : '#3e1d27';
  const gold = night ? '#ffc94f' : '#3a3324';
  const stone = night ? '#120c08' : '#d4c9ae';
  const n = kind === 'west' ? 12 : 16;
  g.translate(R, R);
  g.fillStyle = blue;
  g.beginPath();
  g.arc(0, 0, R, 0, Math.PI * 2);
  g.fill();
  const medallions = (count, radius, size, color, phase = 0) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + phase;
      g.beginPath();
      g.arc(Math.cos(a) * radius, Math.sin(a) * radius, size, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
      g.lineWidth = 7;
      g.strokeStyle = stone;
      g.stroke();
    }
  };
  medallions(n * 2, R * 0.8, R * 0.12, red, Math.PI / (n * 2));
  medallions(n, R * 0.5, R * 0.11, gold, Math.PI / n);
  g.strokeStyle = stone;
  g.lineWidth = 9;
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(a) * R * 0.22, Math.sin(a) * R * 0.22);
    g.lineTo(Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95);
    g.stroke();
  }
  for (const r of [0.22, 0.36, 0.64, 0.95]) {
    g.beginPath();
    g.arc(0, 0, R * r, 0, Math.PI * 2);
    g.lineWidth = r === 0.95 ? 22 : 10;
    g.stroke();
  }
  g.beginPath();
  g.arc(0, 0, R * 0.2, 0, Math.PI * 2);
  g.fillStyle = red;
  g.fill();
  g.beginPath();
  g.arc(0, 0, R * 0.09, 0, Math.PI * 2);
  g.fillStyle = gold;
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function pavingTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d3cab8';
  g.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(120,105,85,${rnd() * 0.08})`;
    g.fillRect(rnd() * 256, rnd() * 256, 3, 3);
  }
  g.strokeStyle = 'rgba(140,125,105,0.55)';
  g.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 256);
    g.moveTo(0, i);
    g.lineTo(256, i);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function createMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const roseMat = (kind) =>
    std({ map: drawRose(kind, false), emissiveMap: drawRose(kind, true), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.4 });

  const M = {
    stone: std({ color: 0xdcd1b7, roughness: 0.92 }),
    shade: std({ color: 0xb3a68b, roughness: 0.95 }),
    statue: std({ color: 0xcdc1a3, roughness: 0.95 }),
    lead: std({ color: 0x8d99a5, roughness: 0.62, metalness: 0.12, side: THREE.DoubleSide }),
    leadDark: std({ color: 0x737c87, roughness: 0.55, metalness: 0.15 }),
    copper: std({ color: 0x67a291, roughness: 0.7 }),
    gold: std({ color: 0xd8b15a, roughness: 0.35, metalness: 0.55 }),
    dark: std({ color: 0x24252b, roughness: 0.95 }),
    glass: std({ color: 0x2b303c, roughness: 0.3, metalness: 0.15, emissive: 0xffa94d, emissiveIntensity: 0 }),
    wood: std({ color: 0x4a3426, roughness: 0.85 }),
    roseWest: roseMat('west'),
    roseTransept: roseMat('transept'),
    // Environnement
    ground: std({ color: 0xaaa293, roughness: 0.95 }),
    paving: std({ map: pavingTexture(), roughness: 0.9 }),
    grass: std({ color: 0x6d9450, roughness: 1 }),
    quay: std({ color: 0xc9bfa9, roughness: 0.95 }),
    water: std({ color: 0x4f7c8a, roughness: 0.18, metalness: 0.25 }),
    building: std({ color: 0xe5dcc7, roughness: 0.9 }),
    zinc: std({ color: 0x6f7b88, roughness: 0.6, metalness: 0.2 }),
    foliage: std({ color: 0xffffff, roughness: 0.95 }),
    trunk: std({ color: 0x5b4636, roughness: 1 }),
    pole: std({ color: 0x2c2f33, roughness: 0.6, metalness: 0.4 }),
    lamp: std({ color: 0xf2e6c8, emissive: 0xffc777, emissiveIntensity: 0, roughness: 0.4 }),
  };
  M.paving.map.repeat.set(26, 24);

  M.setNight = (night) => {
    M.stone.emissive.set(night ? 0x2e1f0c : 0x000000);
    M.shade.emissive.set(night ? 0x1c1208 : 0x000000);
    M.statue.emissive.set(night ? 0x2e1f0c : 0x000000);
    M.glass.emissiveIntensity = night ? 1.5 : 0;
    M.roseWest.emissiveIntensity = night ? 1.3 : 0;
    M.roseTransept.emissiveIntensity = night ? 1.3 : 0;
    M.lamp.emissiveIntensity = night ? 4 : 0;
    M.water.color.set(night ? 0x13233a : 0x4f7c8a);
  };
  return M;
}
