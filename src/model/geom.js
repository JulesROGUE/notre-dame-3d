import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SQ3 = Math.sqrt(3) / 2;

// Arc brisé (ogive équilatérale) de largeur w et de hauteur totale h, posé en y0.
export function archPath(p, w, h, cx = 0, y0 = 0, segs = 6) {
  const rise = Math.min(w * SQ3, h);
  const k = rise / (w * SQ3);
  const hs = h - rise;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  p.moveTo(x0, y0);
  p.lineTo(x1, y0);
  if (hs > 0) p.lineTo(x1, y0 + hs);
  for (let i = 1; i <= segs; i++) {
    const a = (Math.PI / 3) * (i / segs);
    p.lineTo(x0 + w * Math.cos(a), y0 + hs + w * Math.sin(a) * k);
  }
  for (let i = 1; i < segs; i++) {
    const a = (2 * Math.PI) / 3 + (Math.PI / 3) * (i / segs);
    p.lineTo(x1 + w * Math.cos(a), y0 + hs + w * Math.sin(a) * k);
  }
  if (hs > 0) p.lineTo(x0, y0 + hs);
  return p;
}

export const archShape = (w, h, cx, y0, segs) => archPath(new THREE.Shape(), w, h, cx, y0, segs);
export const archHole = (w, h, cx, y0, segs) => archPath(new THREE.Path(), w, h, cx, y0, segs);

export function rectShape(u0, v0, u1, v1) {
  const s = new THREE.Shape();
  s.moveTo(u0, v0);
  s.lineTo(u1, v0);
  s.lineTo(u1, v1);
  s.lineTo(u0, v1);
  return s;
}

export function polyShape(pts) {
  return new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
}

export function circleHole(cx, cy, r) {
  const p = new THREE.Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, true);
  return p;
}

export function circleShape(cx, cy, r) {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r, 0, Math.PI * 2, false);
  return s;
}

export function extrude(shape, depth, w0 = 0, curveSegments = 8) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments });
  if (w0) g.translate(0, 0, w0);
  return g;
}

export function flat(shape, w0 = 0, curveSegments = 8) {
  const g = new THREE.ShapeGeometry(shape, curveSegments);
  if (w0) g.translate(0, 0, w0);
  return g;
}

export function box(u0, u1, v0, v1, w0, w1) {
  const g = new THREE.BoxGeometry(u1 - u0, v1 - v0, w1 - w0);
  g.translate((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2);
  return g;
}

// Archivolte : ogive pleine moins une ogive intérieure (appui sous la base).
export function ringArch(wOut, hOut, t, cx, y0, depth, w0) {
  const s = archShape(wOut, hOut + 0.4, cx, y0 - 0.4);
  s.holes.push(archHole(wOut - 2 * t, hOut - t, cx, y0));
  return extrude(s, depth, w0);
}

// Balustrade ajourée : bande percée de petites arcatures.
export function balustrade(u0, u1, v0, v1, pitch = 0.72) {
  const s = rectShape(u0, v0, u1, v1);
  const n = Math.floor((u1 - u0) / pitch);
  const off = (u1 - u0 - n * pitch) / 2;
  const h = (v1 - v0) * 0.68;
  for (let i = 0; i < n; i++) {
    s.holes.push(archHole(pitch * 0.56, h, u0 + off + pitch * (i + 0.5), v0 + (v1 - v0) * 0.14, 3));
  }
  return s;
}

// Prisme dont la section [z, y] est extrudée le long de x.
export function prismAlongX(pts, x0, x1) {
  const shape = polyShape(pts.map(([z, y]) => [-z, y]));
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false });
  g.rotateY(Math.PI / 2);
  g.translate(x0, 0, 0);
  return g;
}

// Prisme dont la section [x, y] est extrudée le long de z.
export function prismAlongZ(pts, z0, z1) {
  const g = new THREE.ExtrudeGeometry(polyShape(pts), { depth: z1 - z0, bevelEnabled: false });
  g.translate(0, 0, z0);
  return g;
}

export function merge(list) {
  const prepared = list.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) {
      if (k !== 'position' && k !== 'normal' && k !== 'uv') n.deleteAttribute(k);
    }
    n.clearGroups();
    return n;
  });
  return mergeGeometries(prepared, false);
}

export const mat4 = () => new THREE.Matrix4();
export const rotY = (a) => new THREE.Matrix4().makeRotationY(a);
export const trans = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

// Applique une matrice à une liste de géométries et les range dans le collecteur.
export function pushAll(target, list, m) {
  for (const g of list) target.push(m ? g.applyMatrix4(m) : g);
}

// Statue stylisée de hauteur 1 (corps fuselé + tête), mise à l'échelle par instance.
export function statueGeometry() {
  const body = new THREE.CylinderGeometry(0.13, 0.2, 0.8, 7);
  body.translate(0, 0.4, 0);
  const head = new THREE.SphereGeometry(0.1, 8, 6);
  head.translate(0, 0.9, 0);
  return merge([body, head]);
}

export function statueMatrix(x, y, z, h, rot = 0) {
  const m = new THREE.Matrix4();
  m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(h, h, h));
  return m;
}

// Fenêtre unitaire en ogive (1 m × 2,4 m), face à +z.
export const WINDOW_H = 2.4;
export function windowGeometry() {
  return new THREE.ShapeGeometry(archShape(1, WINDOW_H, 0, 0, 6));
}

export function windowMatrix(x, y, z, angle, w, h) {
  const m = new THREE.Matrix4();
  m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle), new THREE.Vector3(w, h / WINDOW_H, 1));
  return m;
}
