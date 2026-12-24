import * as THREE from 'three';

const vertexShader = `
  varying vec2 vNdc;
  void main() {
    vNdc = position.xy;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  uniform vec2 uCenter;
  uniform vec2 uResolution;
  uniform float uSize;
  uniform float uAmount;
  uniform float uSpread;
  uniform float uTime;
  uniform float uRays;
  varying vec2 vNdc;

  const vec3 INK = vec3(0.035, 0.027, 0.051);
  const vec3 CRIMSON = vec3(0.878, 0.067, 0.169);
  const vec3 CYAN = vec3(0.0, 0.84, 0.95);
  const vec3 MAGENTA = vec3(0.93, 0.05, 0.58);
  const vec3 YELLOW = vec3(1.0, 0.85, 0.1);
  const vec3 CREAM = vec3(0.965, 0.937, 0.878);

  float hash(float n) {
    return fract(sin(n * 91.3458) * 47453.5453);
  }

  vec2 inkRays(vec2 p, float px, float reach, float front) {
    float r = length(p * vec2(1.12, 0.92));
    float slot = (atan(p.y, p.x) / 6.2831853 + 0.5) * uRays;
    float id = mod(floor(slot), uRays);
    float seed = hash(id + 1.0);
    float start = 0.55 + seed * 0.75 + uSpread * 0.45 + 0.05 * sin(uTime * 1.4 + seed * 40.0);
    float tip = start + max(0.0, front * 1.45 - start) * (0.65 + 0.35 * hash(id + 7.0));
    float grow = smoothstep(start, start + 0.55 * (reach - start), r);
    float width = (0.12 + 0.36 * hash(id + 3.0)) * grow * (1.0 - smoothstep(mix(start, tip, 0.55), tip, r));
    float soft = uRays / (6.2831853 * max(r, 0.2)) * px * 1.2;
    float mask = 1.0 - smoothstep(width - soft, width + soft, abs(fract(slot) - 0.5));
    mask *= step(0.26, hash(id + 5.0)) * step(start, r) * smoothstep(0.0, soft * 1.5, width);
    return vec2(mask, hash(id + 11.0));
  }

  float inkDots(vec2 pixel, float cell, float ring) {
    vec2 grid = mat2(0.94, 0.342, -0.342, 0.94) * pixel / cell;
    float edge = length(fract(grid) - 0.5) - ring * 0.46;
    return (1.0 - smoothstep(-0.75 / cell, 0.75 / cell, edge)) * smoothstep(0.03, 0.2, ring);
  }

  float krackle(vec2 p, float px, float band) {
    vec2 grid = p * 4.6;
    vec2 base = floor(grid);
    float d = 1.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 cell = base + vec2(float(x), float(y));
        float h = hash(dot(cell, vec2(12.9, 78.2)) * 0.017);
        vec2 at = cell + 0.5 + 0.38 * vec2(sin(h * 50.0), cos(h * 71.0));
        d = min(d, length(grid - at) - (0.12 + 0.52 * h) * band);
      }
    }
    return (1.0 - smoothstep(-px * 4.6, px * 4.6, d)) * smoothstep(0.1, 0.3, band);
  }

  void stamp(inout vec3 color, inout float alpha, vec3 ink, float mask, float strength) {
    color = mix(color, ink, mask);
    alpha = max(alpha, mask * strength);
  }

  void main() {
    float aspect = uResolution.x / uResolution.y;
    vec2 p = (vNdc - uCenter) * vec2(aspect, 1.0) / uSize;
    float r = length(p * vec2(1.12, 0.92));
    float px = 2.0 / (uResolution.y * uSize);
    float reach = 1.0 + 1.6 / uSize;
    float front = mix(0.3, reach, uSpread);
    float ring = exp(-pow((r - front * 0.72) / 0.42, 2.0));
    float cell = uResolution.y / 62.0;
    vec2 pixel = (vNdc - uCenter) * 0.5 * uResolution;
    vec2 slip = vec2(0.055, -0.022) * (0.55 + 0.45 * sin(uSpread * 3.1416)) * smoothstep(0.3, 1.8, r);
    vec2 slipPixel = slip * uSize * 0.5 * uResolution.y;

    vec3 color = INK;
    float alpha = 0.66 * smoothstep(0.35, 2.3, r) + 0.16;

    if (ring > 0.03) {
      stamp(color, alpha, CYAN, inkDots(pixel + slipPixel * 1.4, cell, ring * 0.86), 0.7);
      stamp(color, alpha, CRIMSON, inkDots(pixel, cell, ring), 0.86);
    }

    if (r > 0.4) {
      vec2 cyanRay = inkRays(p + slip, px, reach, front);
      vec2 pinkRay = inkRays(p - slip, px, reach, front);
      vec2 mainRay = inkRays(p, px, reach, front);
      stamp(color, alpha, CYAN, cyanRay.x, 0.94);
      stamp(color, alpha, MAGENTA, pinkRay.x, 0.94);
      vec3 ink = mainRay.y > 0.8 ? CREAM : mainRay.y > 0.68 ? YELLOW : CRIMSON;
      stamp(color, alpha, ink, mainRay.x, 0.96);
    }

    float band = exp(-pow((r - front * 0.98) / 0.3, 2.0)) * smoothstep(0.7, 1.1, r);
    if (band > 0.1) stamp(color, alpha, INK, krackle(p, px, band), 0.96);

    gl_FragColor = vec4(color, alpha * uAmount);
  }
`;

export function createBurst(scene, bookRoot) {
  const uniforms = {
    uCenter: { value: new THREE.Vector2() },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uSize: { value: 0.5 },
    uAmount: { value: 0 },
    uSpread: { value: 0 },
    uTime: { value: 0 },
    uRays: { value: 72 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  const layer = new THREE.Group();
  layer.renderOrder = 1;
  layer.add(mesh);
  scene.add(layer);
  bookRoot.traverse((node) => { if (node.isGroup) node.renderOrder = 2; });

  const center = new THREE.Vector3();

  return {
    update({ amount, spread, time, camera, renderer, position, height, reducedMotion }) {
      mesh.visible = amount > 0.004;
      if (!mesh.visible) return;
      const distance = camera.position.distanceTo(position);
      center.copy(position).project(camera);
      uniforms.uCenter.value.set(center.x, center.y);
      uniforms.uSize.value = height * 0.5 / (distance * Math.tan(camera.fov * Math.PI / 360));
      renderer.getDrawingBufferSize(uniforms.uResolution.value);
      uniforms.uRays.value = camera.aspect < 0.8 ? 52 : 72;
      uniforms.uAmount.value = amount;
      uniforms.uSpread.value = spread;
      uniforms.uTime.value = reducedMotion ? 0 : time;
    },
    dispose() {
      scene.remove(layer);
      geometry.dispose();
      material.dispose();
    },
  };
}
