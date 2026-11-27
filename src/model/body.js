import * as THREE from 'three';
import { box, prismAlongX, prismAlongZ, windowMatrix } from './geom.js';
import {
  D, X_TOWERS_END, X_TRANSEPT_0, X_TRANSEPT_1, X_CROSSING, X_APSE, Z_NAVE, Z_TRIBUNE, Z_CHAPELS, Z_TRANSEPT,
  NAVE_BAYS, CHOIR_BAYS,
} from './dimensions.js';

// Nef, chœur, abside, transept et toitures (coupe : vaisseau central, tribunes, bas-côtés + chapelles).
export function buildBody(C) {
  const x0 = X_TOWERS_END;
  const xa = X_APSE;
  const E = D.eave;
  const R = D.ridge;

  // --- Volumes en long (nef + chœur)
  C.stone.push(box(x0, xa, -0.5, E, -Z_NAVE, Z_NAVE));
  for (const s of [-1, 1]) {
    const zi = s * Z_NAVE;
    const zt = s * Z_TRIBUNE;
    const zc = s * Z_CHAPELS;
    C.stone.push(box(x0, xa, -0.5, 22, Math.min(zi, zt), Math.max(zi, zt)));
    C.stone.push(box(x0, xa, -0.5, 11.5, Math.min(zt, zc), Math.max(zt, zc)));
    // toits en appentis (plomb)
    C.lead.push(prismAlongX([[zi, 21.9], [s * (Z_TRIBUNE + 0.4), 21.9], [zi, 26.4]], x0, xa));
    C.lead.push(prismAlongX([[zt, 11.4], [s * (Z_CHAPELS + 0.3), 11.4], [zt, 15.6]], x0, xa));
    // corniche-balustrade au pied du grand comble
    C.stone.push(box(x0, xa, E, E + 1.0, Math.min(s * 8.15, s * 8.65), Math.max(s * 8.15, s * 8.65)));
    C.stone.push(box(x0, xa, 21.6, 22.3, Math.min(s * 14.0, s * 14.6), Math.max(s * 14.0, s * 14.6)));
    C.stone.push(box(x0, xa, 11.2, 11.9, Math.min(s * 22.6, s * 23.2), Math.max(s * 22.6, s * 23.2)));
  }
  // grand comble de la nef et du chœur (faîtage ≈ 45 m)
  C.lead.push(prismAlongX([[-8.6, E], [8.6, E], [0, R]], x0, xa));
  // pignon de pierre entre les tours
  C.stone.push(prismAlongX([[-8.6, E], [8.6, E], [0, R + 0.4]], x0 - 0.2, x0 + 0.6));

  // --- Abside semi-circulaire (côté est, +x)
  const half = (r, h, y0, seg) => {
    const g = new THREE.CylinderGeometry(r, r, h, seg, 1, false, 0, Math.PI);
    g.translate(xa, y0 + h / 2, 0);
    return g;
  };
  C.stone.push(half(Z_NAVE, E + 0.5, -0.5, 18));
  C.stone.push(half(Z_TRIBUNE, 22.5, -0.5, 22));
  C.stone.push(half(Z_CHAPELS, 12, -0.5, 28));
  const lathe = (pts, seg) => {
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, 0, Math.PI);
    g.translate(xa, 0, 0);
    return g;
  };
  C.lead.push(lathe([[8.6, E], [0.01, R]], 18));
  C.lead.push(lathe([[Z_TRIBUNE + 0.4, 21.9], [Z_NAVE, 26.4]], 22));
  C.lead.push(lathe([[Z_CHAPELS + 0.3, 11.4], [Z_TRIBUNE, 15.6]], 28));
  const parapet = new THREE.CylinderGeometry(8.65, 8.65, 1.0, 18, 1, true, 0, Math.PI);
  parapet.translate(xa, E + 0.5, 0);
  C.stone.push(parapet);

  // --- Transept (48 m × 14 m dans œuvre)
  C.stone.push(box(X_TRANSEPT_0, X_TRANSEPT_1, -0.5, E, -Z_TRANSEPT, Z_TRANSEPT));
  C.lead.push(prismAlongZ([[X_TRANSEPT_0 - 0.4, E], [X_TRANSEPT_1 + 0.4, E], [X_CROSSING, R]], -Z_TRANSEPT - 0.3, Z_TRANSEPT + 0.3));
  for (const xf of [X_TRANSEPT_0 - 0.5, X_TRANSEPT_1]) {
    for (const s of [-1, 1]) {
      C.stone.push(box(xf, xf + 0.5, E, E + 1.0, Math.min(s * 8.6, s * Z_TRANSEPT), Math.max(s * 8.6, s * Z_TRANSEPT)));
    }
  }

  // --- Pilastres des travées (murs hauts)
  const navePitch = (X_TRANSEPT_0 - x0) / NAVE_BAYS;
  const choirPitch = (xa - X_TRANSEPT_1) / CHOIR_BAYS;
  const bayX = [];
  for (let i = 0; i < NAVE_BAYS; i++) bayX.push(x0 + (i + 0.5) * navePitch);
  for (let j = 0; j < CHOIR_BAYS; j++) bayX.push(X_TRANSEPT_1 + (j + 0.5) * choirPitch);
  for (let i = 1; i < NAVE_BAYS; i++) {
    const x = x0 + i * navePitch;
    for (const s of [-1, 1]) C.stone.push(box(x - 0.45, x + 0.45, 22, E, Math.min(s * 8, s * 8.6), Math.max(s * 8, s * 8.6)));
  }
  for (let j = 1; j <= CHOIR_BAYS; j++) {
    const x = X_TRANSEPT_1 + j * choirPitch;
    for (const s of [-1, 1]) C.stone.push(box(x - 0.45, x + 0.45, 22, E, Math.min(s * 8, s * 8.6), Math.max(s * 8, s * 8.6)));
  }

  // --- Fenêtres (instances) : hautes baies, tribunes, chapelles
  for (const x of bayX) {
    for (const s of [-1, 1]) {
      const a = s > 0 ? 0 : Math.PI;
      C.windows.push(windowMatrix(x, 25.2, s * (Z_NAVE + 0.04), a, 3.0, 7.8));
      C.windows.push(windowMatrix(x, 16.4, s * (Z_TRIBUNE + 0.04), a, 2.4, 4.6));
      C.windows.push(windowMatrix(x, 3.0, s * (Z_CHAPELS + 0.04), a, 3.4, 6.8));
    }
  }
  for (let k = 0; k < 6; k++) {
    const t = ((k + 0.5) * Math.PI) / 6;
    const place = (r, y, w, h) => C.windows.push(windowMatrix(xa + r * Math.sin(t), y, r * Math.cos(t), t, w, h));
    place(Z_NAVE + 0.06, 25.2, 2.8, 7.8);
    place(Z_TRIBUNE + 0.06, 16.4, 2.4, 4.6);
    place(Z_CHAPELS + 0.06, 3.0, 3.4, 6.8);
  }
  for (const z of [-18.5, -12.5, 12.5, 18.5]) {
    C.windows.push(windowMatrix(X_TRANSEPT_0 - 0.04, 25.2, z, -Math.PI / 2, 3.0, 7.8));
    C.windows.push(windowMatrix(X_TRANSEPT_1 + 0.04, 25.2, z, Math.PI / 2, 3.0, 7.8));
  }
}
