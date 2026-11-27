import * as THREE from 'three';

// Ciel en dégradé (zénith → horizon → sol), halo du soleil ou de la lune, étoiles la nuit.
export const SKY = {
  day: { top: 0x3f7fc4, horizon: 0xd7e6f2, bottom: 0xbfc6c8, sun: 0xfff1d6, stars: 0, fog: 0xd2e1ee },
  night: { top: 0x050a1c, horizon: 0x24305a, bottom: 0x0c1020, sun: 0x9fb4e6, stars: 1, fog: 0x161d38 },
};

export function createSky() {
  const uniforms = {
    top: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    bottom: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(-0.55, 0.62, 0.56).normalize() },
    sunColor: { value: new THREE.Color() },
    stars: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = wp.xyz - cameraPosition;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom;
      uniform vec3 sunDir; uniform vec3 sunColor; uniform float stars;
      varying vec3 vDir;
      float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = h > 0.0 ? mix(horizon, top, pow(clamp(h, 0.0, 1.0), 0.6)) : mix(horizon, bottom, clamp(-h * 5.0, 0.0, 1.0));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += sunColor * (smoothstep(0.9993, 0.9996, s) * 1.6 + pow(s, 14.0) * 0.22);
        if (stars > 0.0 && h > 0.04) {
          float n = hash(floor(d * 420.0));
          col += vec3(step(0.9972, n)) * stars * smoothstep(0.04, 0.35, h) * 0.9;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 16), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;

  const apply = (night) => {
    const p = night ? SKY.night : SKY.day;
    uniforms.top.value.set(p.top);
    uniforms.horizon.value.set(p.horizon);
    uniforms.bottom.value.set(p.bottom);
    uniforms.sunColor.value.set(p.sun);
    uniforms.stars.value = p.stars;
    uniforms.sunDir.value.set(...(night ? [0.5, 0.45, -0.6] : [-0.55, 0.62, 0.56])).normalize();
  };
  return { mesh, apply };
}
