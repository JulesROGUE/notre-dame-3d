import * as THREE from 'three';

// Soleil d'après-midi venant du sud-ouest (façade et flanc sud éclairés),
// lumière d'ambiance hémisphérique et, la nuit, projecteurs chauds sur la pierre.
export function createLights(scene) {
  const hemi = new THREE.HemisphereLight(0xcfe2f5, 0x8b7f68, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0d8, 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const cam = sun.shadow.camera;
  cam.left = -135;
  cam.right = 135;
  cam.top = 135;
  cam.bottom = -135;
  cam.near = 20;
  cam.far = 800;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.12;
  scene.add(sun);
  scene.add(sun.target);

  const spot = (color, intensity, pos, target, angle, distance) => {
    const s = new THREE.SpotLight(color, intensity, distance, angle, 0.55, 0);
    s.position.set(...pos);
    s.target.position.set(...target);
    s.visible = false;
    scene.add(s);
    scene.add(s.target);
    return s;
  };
  const spots = [
    spot(0xffc27a, 1.9, [-160, 3, 0], [-63.5, 36, 0], 0.38, 175), // façade depuis le parvis
    spot(0xffb766, 1.6, [0, 2, 92], [0, 26, 0], 0.62, 150), // flanc sud depuis la Seine
    spot(0xffb766, 1.4, [125, 2, 25], [40, 30, 0], 0.55, 150), // chevet
    spot(0xffcf8a, 1.3, [3.5, 20, 60], [3.5, 70, 0], 0.3, 120), // flèche
  ];

  const apply = (night) => {
    if (night) {
      hemi.color.set(0x3a4a7a);
      hemi.groundColor.set(0x1a140e);
      hemi.intensity = 0.55;
      sun.color.set(0x9fb4e6);
      sun.intensity = 0.35;
      sun.position.set(220, 200, -270);
    } else {
      hemi.color.set(0xcfe2f5);
      hemi.groundColor.set(0x8b7f68);
      hemi.intensity = 1.15;
      sun.color.set(0xfff0d8);
      sun.intensity = 2.7;
      sun.position.set(-235, 265, 240);
    }
    for (const s of spots) s.visible = night;
  };
  return { apply, sun };
}
