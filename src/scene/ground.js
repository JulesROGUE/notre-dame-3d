import * as THREE from 'three';
import { merge } from '../model/geom.js';

// Île de la Cité : parvis pavé à l'ouest, square à l'est, quai et Seine au sud,
// îlots d'immeubles stylisés autour (aucune donnée cartographique téléchargée).
function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function slab(x0, x1, z0, z1, y0, y1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}

function patch(x0, x1, z0, z1, y) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  return g;
}

export function buildGround(M) {
  const group = new THREE.Group();
  const rnd = rng(42);
  const mesh = (geo, mat, cast = false, receive = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    group.add(m);
    return m;
  };

  // Eau de la Seine (sous les berges)
  mesh(patch(-1500, 1500, -1500, 1500, -3.4), M.water);
  // Berges : dalles épaisses dont la tranche forme le mur de quai
  const sideMats = [M.quay, M.quay, M.ground, M.ground, M.quay, M.quay];
  const bank = (x0, x1, z0, z1) => {
    const m = new THREE.Mesh(slab(x0, x1, z0, z1, -7, 0), sideMats);
    m.receiveShadow = true;
    group.add(m);
  };
  bank(-1400, 255, -165, 46); // île de la Cité
  bank(-1500, 1500, 104, 1500); // rive gauche
  bank(-1500, 1500, -1500, -225); // rive droite

  // Sols
  mesh(patch(-178, -64, -60, 43, 0.04), M.paving); // parvis Notre-Dame
  mesh(patch(-64, 66, -34, 30, 0.03), M.paving); // abords de la cathédrale
  const lawns = [
    patch(-150, -118, 18, 34, 0.08), patch(-112, -80, 18, 34, 0.08), // pelouses du parvis
    patch(-56, 62, 30, 42, 0.06), // jardin côté Seine
    patch(70, 165, -38, -6, 0.06), patch(70, 165, 6, 40, 0.06), // square Jean-XXIII
    patch(170, 245, -40, 38, 0.06),
  ];
  mesh(merge(lawns), M.grass);

  // Arbres (troncs + houppiers instanciés, teintes variées)
  const trees = [];
  for (let x = -172; x <= -70; x += 9) trees.push([x, 39 + rnd() * 2, 6 + rnd() * 2]);
  for (let x = -50; x <= 58; x += 10) trees.push([x, 37 + rnd() * 3, 7 + rnd() * 2]);
  for (let i = 0; i < 26; i++) trees.push([72 + rnd() * 165, -36 + rnd() * 74, 7 + rnd() * 3]);
  for (let x = -420; x <= 420; x += 15) trees.push([x, 112 + rnd() * 3, 7 + rnd() * 2]);
  for (let x = -60; x <= 60; x += 12) trees.push([x, -42 - rnd() * 4, 6 + rnd() * 2]);
  const foliage = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), M.foliage, trees.length);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 1, 6), M.trunk, trees.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const col = new THREE.Color();
  trees.forEach(([x, z, r], i) => {
    m4.compose(new THREE.Vector3(x, r * 0.55 + 4.2, z), q, new THREE.Vector3(r * 0.85, r * 0.95, r * 0.85));
    foliage.setMatrixAt(i, m4);
    col.setHSL(0.22 + rnd() * 0.08, 0.38 + rnd() * 0.15, 0.3 + rnd() * 0.08);
    foliage.setColorAt(i, col);
    m4.compose(new THREE.Vector3(x, 2.6, z), q, new THREE.Vector3(1.4, 5.2, 1.4));
    trunks.setMatrixAt(i, m4);
  });
  for (const t of [foliage, trunks]) {
    t.castShadow = true;
    t.receiveShadow = true;
    t.computeBoundingSphere();
    group.add(t);
  }

  // Immeubles parisiens stylisés : corps clair et comble mansardé en zinc
  const blocks = [
    [-178, -76, -125, -64, 22], // Hôtel-Dieu, au nord du parvis
    [-270, -190, -120, -40, 21],
    [-270, -190, -30, 40, 20],
    [-58, -6, -96, -52, 19],
    [2, 52, -96, -52, 20],
    [60, 112, -96, -50, 18],
  ];
  for (let x = -520; x < 520; ) {
    const w = 18 + rnd() * 18;
    blocks.push([x, x + w - 1.5, 122, 150 + rnd() * 14, 17 + rnd() * 7]);
    x += w;
  }
  for (let x = -520; x < 520; ) {
    const w = 20 + rnd() * 20;
    blocks.push([x, x + w - 1.5, -275 - rnd() * 12, -240, 18 + rnd() * 8]);
    x += w;
  }
  const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.building, blocks.length);
  const roofGeo = new THREE.CylinderGeometry(0.42 * Math.SQRT2, 0.5 * Math.SQRT2, 1, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  const roofs = new THREE.InstancedMesh(roofGeo, M.zinc, blocks.length);
  blocks.forEach(([x0, x1, z0, z1, h], i) => {
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const w = x1 - x0;
    const d = z1 - z0;
    m4.compose(new THREE.Vector3(cx, h / 2, cz), q, new THREE.Vector3(w, h, d));
    bodies.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(cx, h + 2.6, cz), q, new THREE.Vector3(w, 5.2, d));
    roofs.setMatrixAt(i, m4);
  });
  for (const t of [bodies, roofs]) {
    t.castShadow = true;
    t.receiveShadow = true;
    t.computeBoundingSphere();
    group.add(t);
  }

  // Lampadaires (allumés la nuit)
  const lamps = [];
  for (let x = -172; x <= -72; x += 12.5) {
    lamps.push([x, -57]);
    lamps.push([x, 44]);
  }
  for (let x = -50; x <= 240; x += 16) lamps.push([x, 44.5]);
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.12, 4.6, 6), M.pole, lamps.length);
  const globes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 10, 8), M.lamp, lamps.length);
  lamps.forEach(([x, z], i) => {
    m4.makeTranslation(x, 2.3, z);
    poles.setMatrixAt(i, m4);
    m4.makeTranslation(x, 4.8, z);
    globes.setMatrixAt(i, m4);
  });
  for (const t of [poles, globes]) {
    t.computeBoundingSphere();
    group.add(t);
  }
  return group;
}
