import * as THREE from 'three';
import {
  archShape, archHole, rectShape, polyShape, circleHole, circleShape, extrude, flat, box, ringArch, balustrade,
  rotY, trans, pushAll,
} from './geom.js';
import { X_CROSSING, Z_TRANSEPT } from './dimensions.js';

// Pignons nord et sud du transept : portail, claire-voie, rose de 13,1 m, gâble, tourelles.
// Repère local : u le long de la façade, v = hauteur, w = vers l'extérieur.
export function buildTransepts(C) {
  for (const side of [1, -1]) {
    const S = [];
    const G = [];
    const W = [];
    const P = []; // voussures (pierre plus sombre)
    const roses = [];

    // Tourelles d'angle et leurs flèches
    for (const t of [-1, 1]) {
      const uT = t * 9.3;
      const wT = -0.65;
      S.push(box(uT - 1.3, uT + 1.3, -0.5, 41, wT - 1.85, wT + 1.85));
      S.push(box(uT - 1.05, uT + 1.05, 41, 45.5, wT - 1.05, wT + 1.05));
      for (const a of [-1, 1]) {
        const g = flat(archShape(0.7, 3.2, uT + a * 0.45, 41.6, 3), wT + 1.09);
        G.push(g);
      }
      const sp = new THREE.CylinderGeometry(0.05, 1.5, 11, 4);
      sp.rotateY(Math.PI / 4);
      sp.translate(uT, 51, wT);
      S.push(sp);
      for (const du of [-1, 1]) {
        for (const dw of [-1, 1]) {
          const pin = new THREE.CylinderGeometry(0.02, 0.32, 3.2, 4);
          pin.translate(uT + du * 1.05, 47.1, wT + dw * 1.05);
          S.push(pin);
        }
      }
    }

    // Portail sous gâble
    const porch = rectShape(-4.4, -0.5, 4.4, 12.4);
    porch.holes.push(archHole(5.6, 10.8, 0, 0));
    S.push(extrude(porch, 1.4, 0));
    S.push(flat(archShape(5.6, 10.8, 0, 0), 0.03));
    W.push(box(-2.6, 2.6, 0, 5.2, 0.03, 0.15));
    S.push(box(-2.8, 2.8, 5.2, 5.7, 0.03, 0.5));
    S.push(box(-0.3, 0.3, 0, 5.2, 0.03, 0.6));
    P.push(ringArch(5.5, 10.7, 0.45, 0, 0, 0.5, 0.9));
    P.push(ringArch(4.6, 10.0, 0.45, 0, 0, 0.5, 0.45));
    const gable = polyShape([[-4.4, 12.4], [4.4, 12.4], [0, 19.4]]);
    gable.holes.push(circleHole(0, 14.9, 1.3));
    S.push(extrude(gable, 0.6, 0.8));
    const oc = new THREE.CircleGeometry(1.3, 18);
    oc.translate(0, 14.9, 0.82);
    G.push(oc);

    // Claire-voie de lancettes sous la rose
    for (let k = 0; k < 9; k++) G.push(flat(archShape(1.1, 4.4, -6.4 + 1.6 * k, 13.2, 4), 0.04));
    S.push(box(-8, 8, 12.4, 12.9, 0, 0.4));
    S.push(box(-8, 8, 17.7, 18.2, 0, 0.45));

    // Rose de 13,1 m dans son cadre carré
    const ring = circleShape(0, 25.2, 7.25);
    ring.holes.push(circleHole(0, 25.2, 6.55));
    S.push(extrude(ring, 0.55, 0, 24));
    const rose = new THREE.CircleGeometry(6.55, 72);
    rose.translate(0, 25.2, 0.05);
    roses.push({ geometry: rose, kind: 'transept' });
    S.push(box(-7.8, 7.8, 32.4, 33.0, 0, 0.5));
    S.push(box(-7.8, -7.2, 18.2, 32.4, 0, 0.5));
    S.push(box(7.2, 7.8, 18.2, 32.4, 0, 0.5));

    // Balustrade et gâble percé d'une petite rose
    S.push(box(-8.2, 8.2, 33.1, 34.0, 0, 1.0));
    S.push(extrude(balustrade(-8, 8, 34.0, 35.2, 0.7), 0.25, 0.7));
    const pignon = polyShape([[-8, 35.0], [8, 35.0], [0, 47.0]]);
    pignon.holes.push(circleHole(0, 40.0, 2.3));
    S.push(extrude(pignon, 0.8, -0.2));
    const small = new THREE.CircleGeometry(2.3, 32);
    small.translate(0, 40.0, 0.36);
    roses.push({ geometry: small, kind: 'west' });
    const top = new THREE.CylinderGeometry(0.02, 0.45, 2.6, 4);
    top.translate(0, 48.2, 0.2);
    S.push(top);

    const M = trans(X_CROSSING, 0, side * Z_TRANSEPT).multiply(rotY(side > 0 ? 0 : Math.PI));
    pushAll(C.stone, S, M);
    pushAll(C.glass, G, M);
    pushAll(C.wood, W, M);
    pushAll(C.shade, P, M);
    for (const r of roses) C.roses.push({ geometry: r.geometry.applyMatrix4(M), kind: r.kind });
  }
}
