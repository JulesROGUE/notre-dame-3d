import * as THREE from 'three';
import { merge, statueGeometry, windowGeometry } from './geom.js';
import { buildFacade } from './facade.js';
import { buildBody } from './body.js';
import { buildButtresses } from './buttresses.js';
import { buildTransepts } from './transept.js';
import { buildSpire } from './spire.js';

// Assemble la cathédrale : chaque partie dépose ses géométries dans un collecteur,
// puis tout est fusionné par matériau (quelques appels de dessin seulement).
export function buildCathedral(M) {
  const C = {
    stone: [], shade: [], lead: [], leadDark: [], dark: [], glass: [], wood: [], copper: [], gold: [],
    statues: [], copperStatues: [], windows: [], crockets: [], roses: [],
  };
  buildFacade(C);
  buildBody(C);
  buildButtresses(C);
  buildTransepts(C);
  buildSpire(C);

  const group = new THREE.Group();
  group.name = 'notre-dame';
  const add = (list, mat, cast = true) => {
    if (!list.length) return;
    const mesh = new THREE.Mesh(merge(list), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  add(C.stone, M.stone);
  add(C.shade, M.shade);
  add(C.lead, M.lead);
  add(C.leadDark, M.leadDark);
  add(C.dark, M.dark, false);
  add(C.glass, M.glass, false);
  add(C.wood, M.wood, false);
  add(C.gold, M.gold);

  const instanced = (geo, mat, list, cast = true) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  const statue = statueGeometry();
  instanced(statue, M.statue, C.statues);
  instanced(statue, M.copper, C.copperStatues);
  instanced(windowGeometry(), M.glass, C.windows, false);
  instanced(new THREE.ConeGeometry(0.22, 0.6, 4), M.leadDark, C.crockets);

  for (const r of C.roses) {
    const mesh = new THREE.Mesh(r.geometry, r.kind === 'west' ? M.roseWest : M.roseTransept);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
