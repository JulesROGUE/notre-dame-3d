import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSky, SKY } from './sky.js';
import { createLights } from './lighting.js';
import { buildGround } from './ground.js';
import { createMaterials } from '../model/materials.js';
import { buildCathedral } from '../model/index.js';
import { VIEWPOINTS } from '../viewpoints.js';

// Rendu à la demande : une image au chargement, puis seulement quand la caméra bouge,
// pendant les transitions (1,2 s) ou pendant la visite lancée par le bouton.
export function createViewer(host, { night = false, view = 'facade', onTour = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(SKY.day.fog, 380, 1500);
  const camera = new THREE.PerspectiveCamera(42, (host.clientWidth || 1) / (host.clientHeight || 1), 1, 5000);

  const materials = createMaterials();
  const sky = createSky();
  scene.add(sky.mesh);
  const lights = createLights(scene);
  scene.add(buildGround(materials));
  scene.add(buildCathedral(materials));

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.minDistance = 25;
  controls.maxDistance = 560;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.zoomSpeed = 0.9;

  const render = () => {
    const t = controls.target;
    t.y = THREE.MathUtils.clamp(t.y, 0, 90);
    t.x = THREE.MathUtils.clamp(t.x, -260, 260);
    t.z = THREE.MathUtils.clamp(t.z, -260, 260);
    if (camera.position.y < 2) camera.position.y = 2;
    renderer.render(scene, camera);
  };
  controls.addEventListener('change', render);

  let anim = 0;
  let tour = 0;
  const stopTour = () => {
    if (tour) cancelAnimationFrame(tour);
    tour = 0;
    onTour(false);
  };
  controls.addEventListener('start', () => {
    if (anim) cancelAnimationFrame(anim);
    anim = 0;
    stopTour();
  });

  const goTo = (name, instant = false) => {
    const v = VIEWPOINTS[name] ?? VIEWPOINTS.facade;
    stopTour();
    if (anim) cancelAnimationFrame(anim);
    anim = 0;
    const p1 = new THREE.Vector3(...v.position);
    const t1 = new THREE.Vector3(...v.target);
    if (instant) {
      camera.position.copy(p1);
      controls.target.copy(t1);
      controls.update();
      render();
      return;
    }
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 1200);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      camera.position.lerpVectors(p0, p1, e);
      controls.target.lerpVectors(t0, t1, e);
      controls.update();
      render();
      anim = k < 1 ? requestAnimationFrame(step) : 0;
    };
    anim = requestAnimationFrame(step);
  };

  const toggleTour = () => {
    if (tour) return stopTour();
    if (anim) cancelAnimationFrame(anim);
    anim = 0;
    let last = performance.now();
    const axis = new THREE.Vector3(0, 1, 0);
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const off = camera.position.clone().sub(controls.target).applyAxisAngle(axis, dt * 0.16);
      camera.position.copy(controls.target).add(off);
      controls.update();
      render();
      tour = requestAnimationFrame(loop);
    };
    tour = requestAnimationFrame(loop);
    onTour(true);
  };

  const setNight = (n) => {
    materials.setNight(n);
    lights.apply(n);
    sky.apply(n);
    scene.fog.color.set(n ? SKY.night.fog : SKY.day.fog);
    renderer.toneMappingExposure = n ? 1.15 : 1.0;
    render();
  };

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  materials.setNight(night);
  lights.apply(night);
  sky.apply(night);
  scene.fog.color.set(night ? SKY.night.fog : SKY.day.fog);
  renderer.toneMappingExposure = night ? 1.15 : 1.0;
  goTo(view, true);

  return {
    goTo,
    setNight,
    toggleTour,
    dispose() {
      if (anim) cancelAnimationFrame(anim);
      if (tour) cancelAnimationFrame(tour);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
