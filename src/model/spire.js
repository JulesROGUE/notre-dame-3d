import * as THREE from 'three';
import { box, statueMatrix } from './geom.js';
import { D, X_CROSSING } from './dimensions.js';

// Flèche de Viollet-le-Duc (1859) : bois et plomb, 93 m, 96 m avec le coq.
// Seize statues de cuivre descendent les noues aux quatre angles de la croisée.
export function buildSpire(C) {
  const cx = X_CROSSING;
  const oct = (rTop, rBot, y0, y1) => {
    const g = new THREE.CylinderGeometry(rTop, rBot, y1 - y0, 8);
    g.rotateY(Math.PI / 8);
    g.translate(cx, (y0 + y1) / 2, 0);
    return g;
  };
  // Étage 1 : beffroi octogonal ajouré
  C.leadDark.push(oct(3.3, 3.3, 41, 57));
  C.leadDark.push(oct(3.6, 3.6, 56.4, 57.2));
  // Étage 2
  C.leadDark.push(oct(2.4, 2.4, 57, 66));
  C.leadDark.push(oct(2.65, 2.65, 65.6, 66.3));
  // Aiguille
  C.leadDark.push(oct(0.06, 2.0, 66, 93.2));

  const ap1 = 3.3 * Math.cos(Math.PI / 8);
  const ap2 = 2.4 * Math.cos(Math.PI / 8);
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4; // milieu des faces
    const dir = new THREE.Vector3(Math.sin(t), 0, Math.cos(t));
    // hautes baies sombres
    const bay = new THREE.PlaneGeometry(1.25, 7.5);
    bay.rotateY(t);
    bay.translate(cx + dir.x * (ap1 + 0.03), 51.2, dir.z * (ap1 + 0.03));
    C.dark.push(bay);
    const bay2 = new THREE.PlaneGeometry(0.9, 4.6);
    bay2.rotateY(t);
    bay2.translate(cx + dir.x * (ap2 + 0.03), 61.3, dir.z * (ap2 + 0.03));
    C.dark.push(bay2);
    // gâbles au sommet de chaque face
    const gab = new THREE.CylinderGeometry(0.02, 1.25, 3.2, 3);
    gab.scale(1, 1, 0.25);
    gab.rotateY(t);
    gab.translate(cx + dir.x * ap1, 58.6, dir.z * ap1);
    C.leadDark.push(gab);
    // pinacles d'angle
    const c = t + Math.PI / 8;
    const pin = new THREE.CylinderGeometry(0.02, 0.35, 7, 6);
    pin.translate(cx + Math.sin(c) * 3.55, 56, Math.cos(c) * 3.55);
    C.leadDark.push(pin);
    const pin2 = new THREE.CylinderGeometry(0.02, 0.25, 4.6, 6);
    pin2.translate(cx + Math.sin(c) * 2.6, 66.5, Math.cos(c) * 2.6);
    C.leadDark.push(pin2);
    // crochets le long des arêtes de l'aiguille
    for (let y = 67.5; y < 92; y += 1.75) {
      const r = 2.0 - ((y - 66) / 27.2) * 1.94 + 0.12;
      const m = new THREE.Matrix4().makeTranslation(cx + Math.sin(c) * r, y, Math.cos(c) * r);
      C.crockets.push(m);
    }
  }
  // Globe, croix et coq (sommet à 96 m)
  const globe = new THREE.SphereGeometry(0.4, 10, 8);
  globe.translate(cx, 93.4, 0);
  C.gold.push(globe);
  C.gold.push(box(cx - 0.09, cx + 0.09, 93.6, 95.3, -0.09, 0.09));
  C.gold.push(box(cx - 0.09, cx + 0.09, 94.6, 94.8, -0.6, 0.6));
  const coq = new THREE.SphereGeometry(0.3, 8, 6);
  coq.scale(1.3, 1, 0.5);
  coq.translate(cx, 95.7, 0);
  C.gold.push(coq);

  // Statues de cuivre : 4 rangées de 3 apôtres + 1 symbole d'évangéliste
  const diag = 8.6 * Math.SQRT2;
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const ux = dx / Math.SQRT2;
    const uz = dz / Math.SQRT2;
    const rot = Math.atan2(ux, uz);
    [5.4, 7.1, 8.8, 10.5].forEach((d, i) => {
      const y = D.ridge - (D.ridge - D.eave) * (d / diag);
      const h = i === 3 ? 2.2 : 3.4;
      C.copperStatues.push(statueMatrix(cx + ux * d, y - 0.3, uz * d, h, rot));
    });
  }
}
