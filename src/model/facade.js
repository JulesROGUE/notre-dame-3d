import * as THREE from 'three';
import {
  archShape, archHole, rectShape, polyShape, circleHole, circleShape, extrude, flat, box, ringArch,
  balustrade, rotY, trans, pushAll, statueMatrix,
} from './geom.js';
import { X_WEST } from './dimensions.js';

// Façade occidentale et tours (1200-1250).
// Repère local : u = nord → sud (z monde), v = hauteur, w = vers l'ouest (sortant de la façade).
const HW = 19.5; // demi-largeur du corps, hors contreforts d'angle (façade 43,5 m avec eux)

export function buildFacade(C) {
  const S = []; // pierre
  const G = []; // vitraux
  const K = []; // abat-sons
  const W = []; // portes
  const P = []; // plomb
  const SH = []; // pierre dans l'ombre des voussures
  const statues = [];
  const roses = [];

  // --- Masses en retrait
  S.push(box(-HW, -4, 0, 45.4, -14, -1.2));
  S.push(box(4, HW, 0, 45.4, -14, -1.2));
  S.push(box(-4, 4, 0, 37.4, -14, -1.2));

  // --- Registre des portails (0 → 20 m)
  const portals = [
    { cx: -13.4, w: 8.2, h: 13.0, gable: true }, // portail de la Vierge
    { cx: 0, w: 9.8, h: 15.8 }, // portail du Jugement dernier
    { cx: 13.4, w: 8.2, h: 13.0 }, // portail Sainte-Anne
  ];
  const wall = rectShape(-HW, -0.5, HW, 20);
  for (const p of portals) wall.holes.push(archHole(p.w, p.h, p.cx, 0));
  S.push(extrude(wall, 2.2, -1.2));
  for (const p of portals) {
    for (let i = 0; i < 4; i++) {
      const wo = p.w - i - 0.02;
      const ho = p.h - 0.5 * i;
      SH.push(ringArch(wo, ho, 0.5, p.cx, 0, 0.55, 1.0 - 0.55 * (i + 1)));
      for (const side of [-1, 1]) {
        statues.push(statueMatrix(p.cx + side * (wo / 2 - 0.25), 1.3, 1.0 - 0.55 * i + 0.2, 2.5, side * 0.5));
      }
      SH.push(box(p.cx - wo / 2, p.cx - wo / 2 + 0.5, 0, 1.3, 1.0 - 0.55 * (i + 1), 1.0 - 0.55 * i + 0.4));
      SH.push(box(p.cx + wo / 2 - 0.5, p.cx + wo / 2, 0, 1.3, 1.0 - 0.55 * (i + 1), 1.0 - 0.55 * i + 0.4));
    }
    const wf = p.w - 4;
    const hf = p.h - 2;
    const lintel = hf * 0.5;
    S.push(flat(archShape(wf, hf, p.cx, 0), -1.17)); // tympan
    S.push(box(p.cx - wf / 2, p.cx + wf / 2, lintel, lintel + 0.5, -1.18, -0.85));
    S.push(box(p.cx - wf / 2 + 0.3, p.cx + wf / 2 - 0.3, hf * 0.66, hf * 0.66 + 0.3, -1.18, -0.95));
    S.push(box(p.cx - wf / 2 + 0.8, p.cx + wf / 2 - 0.8, hf * 0.8, hf * 0.8 + 0.25, -1.18, -0.98));
    W.push(box(p.cx - wf / 2 + 0.1, p.cx + wf / 2 - 0.1, 0, lintel, -1.17, -1.05));
    S.push(box(p.cx - 0.35, p.cx + 0.35, 0, lintel, -1.17, -0.55)); // trumeau
    statues.push(statueMatrix(p.cx, 1.0, -0.65, 2.6));
    if (p.gable) {
      const chevron = polyShape([
        [p.cx - 4.9, 9.4], [p.cx - 4.1, 9.4], [p.cx, 17.2], [p.cx + 4.1, 9.4], [p.cx + 4.9, 9.4], [p.cx, 18.6],
      ]);
      S.push(extrude(chevron, 0.45, 1.0));
    }
  }

  // Contreforts du registre inférieur, avec leurs statues en niche
  const buttress = [
    [-21.75, -18.75], [-8.0, -5.6], [5.6, 8.0], [18.75, 21.75],
  ];
  for (const [a, b] of buttress) {
    const c = (a + b) / 2;
    S.push(box(a, b, -0.5, 20, -1.2, 2.6));
    S.push(box(c - 0.85, c + 0.85, 6.9, 7.5, 2.4, 3.3));
    S.push(box(c - 1.0, c + 1.0, 10.9, 11.5, 2.2, 3.4));
    statues.push(statueMatrix(c, 7.5, 2.85, 3.2));
  }

  // --- Galerie des rois : 28 niches à 20 m
  S.push(box(-21.75, 21.75, 20, 24.6, -1.2, 1.2));
  const kings = rectShape(-21.75, 20, 21.75, 24.6);
  const pitch = 40 / 28;
  for (let k = 0; k < 28; k++) {
    const u = -20 + pitch * (k + 0.5);
    kings.holes.push(archHole(1.05, 3.4, u, 20.45, 4));
    statues.push(statueMatrix(u, 20.45, 1.85, 3.0));
  }
  S.push(extrude(kings, 1.4, 1.2));

  // --- Galerie de la Vierge : balcon et balustrade
  S.push(box(-21.75, 21.75, 24.6, 25.3, -1.2, 3.0));
  S.push(extrude(balustrade(-21.6, 21.6, 25.3, 26.6), 0.25, 2.6));

  // --- Registre de la rose (9,6 m) et baies jumelées latérales
  const rw = rectShape(-HW, 25.3, HW, 37.4);
  rw.holes.push(circleHole(0, 31.6, 4.85));
  for (const s of [-1, 1]) {
    for (const u of [9.45, 13.25]) {
      rw.holes.push(archHole(2.2, 5.6, s * u, 27.6));
      G.push(flat(archShape(2.2, 5.6, s * u, 27.6), -1.17));
    }
    rw.holes.push(circleHole(s * 11.35, 34.75, 1.1));
    const oc = new THREE.CircleGeometry(1.1, 20);
    oc.translate(s * 11.35, 34.75, -1.17);
    G.push(oc);
    S.push(ringArch(7.6, 9.9, 0.5, s * 11.35, 26.9, 0.5, 0));
  }
  S.push(extrude(rw, 1.2, -1.2, 16));
  const ring = circleShape(0, 31.6, 5.7);
  ring.holes.push(circleHole(0, 31.6, 4.85));
  S.push(extrude(ring, 0.6, 0, 24));
  const rose = new THREE.CircleGeometry(4.85, 64);
  rose.translate(0, 31.6, -0.6);
  roses.push({ geometry: rose, kind: 'west' });
  for (const [a, b] of [[-21.6, -18.9], [-7.95, -5.75], [5.75, 7.95], [18.9, 21.6]]) {
    S.push(box(a, b, 25.3, 37.4, -1.2, 1.4));
  }

  // --- Grande galerie ajourée (37,4 → 43,6 m)
  const gal = rectShape(-HW, 37.4, HW, 43.6);
  for (const u of [-4, -2, 0, 2, 4]) gal.holes.push(archHole(1.45, 4.8, u, 38.0, 5));
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) gal.holes.push(archHole(1.2, 4.8, s * (9.16 + 1.72 * k), 38.0, 5));
  }
  S.push(extrude(gal, 0.7, -0.7));
  for (const [a, b] of [[-21.6, -18.9], [-8.0, -5.4], [5.4, 8.0], [18.9, 21.6]]) {
    S.push(box(a, b, 37.4, 45.4, -1.2, 0.9));
  }
  S.push(box(-21.75, 21.75, 43.6, 44.3, -1.4, 1.1));
  S.push(extrude(balustrade(-21.6, 21.6, 44.3, 45.5, 0.7), 0.25, 0.8));

  // --- Tours (45,4 → 69 m)
  const hu = 7.75;
  const hw = 6.85;
  const wc = -7.15;
  for (const s of [-1, 1]) {
    const uc = s * 11.75;
    S.push(box(uc - hu, uc + hu, 45.4, 66.6, wc - hw, wc + hw));
    for (const du of [-1, 1]) {
      for (const dw of [-1, 1]) {
        const cu = uc + du * hu;
        const cw = wc + dw * hw;
        S.push(box(cu - 1.1, cu + 1.1, 45.4, 64.4, cw - 1.1, cw + 1.1));
        S.push(box(cu - 0.8, cu + 0.8, 64.4, 66.6, cw - 0.8, cw + 0.8));
        const pin = new THREE.CylinderGeometry(0.02, 0.6, 3.0, 4);
        pin.rotateY(Math.PI / 4);
        pin.translate(cu, 68.9, cw);
        S.push(pin);
        const pin2 = new THREE.CylinderGeometry(0.02, 0.55, 3.6, 4);
        pin2.rotateY(Math.PI / 4);
        pin2.translate(cu + du * 1.1, 47.2, cw + dw * 1.1);
        S.push(pin2);
      }
    }
    // Faces : deux hautes baies en lancette (abat-sons) sous un grand arc
    const faces = [
      [0, uc, wc + hw], [Math.PI, uc, wc - hw], [Math.PI / 2, uc + hu, wc], [-Math.PI / 2, uc - hu, wc],
    ];
    for (const [ang, fu, fw] of faces) {
      const m = trans(fu, 0, fw).multiply(rotY(ang));
      const fs = [];
      const fk = [];
      for (const a of [-1.95, 1.95]) {
        fk.push(flat(archShape(2.4, 14.5, a, 48), 0.04));
        fs.push(ringArch(3.3, 15.0, 0.45, a, 48, 0.5, 0));
      }
      fs.push(ringArch(8.6, 16.6, 0.5, 0, 47.3, 0.3, 0));
      fs.push(box(-4.6, 4.6, 46.4, 46.9, 0, 0.5));
      pushAll(S, fs, m);
      pushAll(K, fk, m);
    }
    // Couronnement : corniche, terrasse en plomb, balustrade
    S.push(box(uc - hu - 0.5, uc + hu + 0.5, 66.6, 67.4, wc - hw - 0.5, wc + hw + 0.5));
    P.push(box(uc - hu, uc + hu, 67.4, 67.55, wc - hw, wc + hw));
    const front = extrude(balustrade(-hu - 0.4, hu + 0.4, 67.4, 68.7, 0.7), 0.25, -0.125);
    const side = extrude(balustrade(-hw - 0.4, hw + 0.4, 67.4, 68.7, 0.7), 0.25, -0.125);
    S.push(front.clone().translate(uc, 0, wc + hw + 0.3));
    S.push(front.translate(uc, 0, wc - hw - 0.3));
    S.push(side.clone().applyMatrix4(trans(uc + hu + 0.3, 0, wc).multiply(rotY(Math.PI / 2))));
    S.push(side.applyMatrix4(trans(uc - hu - 0.3, 0, wc).multiply(rotY(Math.PI / 2))));
    // Tourelle d'escalier coiffée
    const tu = uc + s * 4.6;
    const tw = wc - 3.4;
    const tur = new THREE.CylinderGeometry(1.3, 1.3, 4.6, 8);
    tur.translate(tu, 68.2, tw);
    S.push(tur);
    const cone = new THREE.CylinderGeometry(0.05, 1.5, 2.9, 8);
    cone.translate(tu, 71.95, tw);
    P.push(cone);
  }

  // --- Flancs du massif : baies et contreforts
  for (const s of [-1, 1]) {
    for (const [v0, h] of [[7, 7], [26, 7.5]]) {
      const g = flat(archShape(2.6, h, 0, v0), 0);
      g.applyMatrix4(trans(s * (HW + 0.04), 0, -7.6).multiply(rotY(s * Math.PI / 2)));
      G.push(g);
    }
    S.push(box(s > 0 ? HW : -HW - 1.6, s > 0 ? HW + 1.6 : -HW, -0.5, 43.6, -13.9, -12.3));
  }

  // Passage du repère local au repère monde : x = X_WEST - w, z = u
  const M = trans(X_WEST, 0, 0).multiply(rotY(-Math.PI / 2));
  pushAll(C.stone, S, M);
  pushAll(C.glass, G, M);
  pushAll(C.dark, K, M);
  pushAll(C.wood, W, M);
  pushAll(C.lead, P, M);
  pushAll(C.shade, SH, M);
  for (const s of statues) C.statues.push(M.clone().multiply(s));
  for (const r of roses) C.roses.push({ geometry: r.geometry.applyMatrix4(M), kind: r.kind });
}
