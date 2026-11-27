import * as THREE from 'three';
import { box, extrude, rotY, trans } from './geom.js';
import { X_TOWERS_END, X_TRANSEPT_0, X_TRANSEPT_1, X_APSE, NAVE_BAYS, CHOIR_BAYS } from './dimensions.js';

// Arcs-boutants d'une seule volée (≈ 12 à 15 m) et culées surmontées de pinacles.
const R_PIER = 20.2; // nu intérieur des culées
const R_WALL = 8; // mur du vaisseau central
const L = R_PIER - R_WALL;

function flyerGeometry() {
  // Profil dans le plan (s, v) : s = 0 à la culée, s = L contre le mur haut.
  const s = new THREE.Shape();
  s.moveTo(0, 21.5);
  s.lineTo(0, 27.2);
  s.lineTo(L, 32.6);
  s.lineTo(L, 30.2);
  s.quadraticCurveTo(1.0, 29.6, 0, 21.5);
  const g = extrude(s, 0.9, -0.45, 14);
  g.rotateY(Math.PI / 2); // s → -z, épaisseur → x
  g.translate(0, 0, R_PIER);
  return g;
}

function pierGeometries() {
  const pier = box(-0.75, 0.75, -0.5, 27.6, R_PIER, 23.6);
  const step = box(-0.9, 0.9, 11.2, 12.0, R_PIER + 0.4, 23.9);
  const pin = new THREE.CylinderGeometry(0.03, 1.0, 5.2, 4);
  pin.rotateY(Math.PI / 4);
  pin.translate(0, 30.2, 21.9);
  const gablet = box(-0.85, 0.85, 27.4, 28.0, R_PIER - 0.1, 23.75);
  return [pier, step, pin, gablet];
}

export function buildButtresses(C) {
  const flyer = flyerGeometry();
  const pier = pierGeometries();
  const place = (m) => {
    C.stone.push(flyer.clone().applyMatrix4(m));
    for (const p of pier) C.stone.push(p.clone().applyMatrix4(m));
  };
  const navePitch = (X_TRANSEPT_0 - X_TOWERS_END) / NAVE_BAYS;
  const choirPitch = (X_APSE - X_TRANSEPT_1) / CHOIR_BAYS;
  const xs = [];
  for (let i = 1; i < NAVE_BAYS; i++) xs.push(X_TOWERS_END + i * navePitch);
  for (let j = 1; j <= CHOIR_BAYS; j++) xs.push(X_TRANSEPT_1 + j * choirPitch);
  for (const x of xs) {
    place(trans(x, 0, 0)); // côté sud
    place(trans(x, 0, 0).multiply(rotY(Math.PI))); // côté nord
  }
  // Chevet : arcs-boutants rayonnants autour de l'abside
  for (let k = 1; k <= 5; k++) place(trans(X_APSE, 0, 0).multiply(rotY((k * Math.PI) / 6)));
}
