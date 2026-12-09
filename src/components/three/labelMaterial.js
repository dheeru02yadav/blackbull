// Physical label material that blends two flavour labels with a "re-print"
// wipe: the new design climbs up the can behind a glowing energy seam.
// Both labels keep the exact same geometry; only the textures change.
import * as THREE from 'three'

export function createLabelMaterial({ labels, droplets }) {
  const first = labels[0]
  const mat = new THREE.MeshPhysicalMaterial({
    map: first.map,
    roughnessMap: first.orm,
    metalnessMap: first.orm,
    roughness: 1,
    metalness: 1,
    clearcoat: 0.8,
    clearcoatRoughness: 0.08,
    clearcoatNormalMap: droplets,
    clearcoatNormalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: 1.15,
  })

  const uniforms = {
    mapB: { value: first.map },
    ormB: { value: first.orm },
    uMix: { value: 0 },
    uEdge: { value: new THREE.Color('#ffffff') },
    uGlowA: { value: 0.3 },
    uGlowB: { value: 0.3 },
    uTime: { value: 0 },
  }
  mat.userData.uniforms = uniforms

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform sampler2D mapB;
        uniform sampler2D ormB;
        uniform float uMix;
        uniform vec3 uEdge;
        uniform float uGlowA;
        uniform float uGlowB;
        uniform float uTime;`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        vec2 bbUv = vMapUv;
        // wavy front that climbs from the bottom of the label to the top
        float bbWave = sin(bbUv.x * 6.2831 * 5.0 + uTime * 1.7) * 0.018
                     + sin(bbUv.x * 6.2831 * 13.0 - uTime * 2.3) * 0.007;
        float bbFront = uMix * 1.24 - 0.12;
        float bbD = bbUv.y + bbWave - bbFront;
        float bbW = 1.0 - smoothstep(-0.012, 0.012, bbD);
        float bbActive = step(0.001, uMix) * step(uMix, 0.999);
        float bbEdge = (1.0 - smoothstep(0.0, 0.03, abs(bbD))) * bbActive;
        vec4 bbColA = texture2D(map, bbUv);
        vec4 bbColB = texture2D(mapB, bbUv);
        vec4 bbOrmA = texture2D(roughnessMap, bbUv);
        vec4 bbOrmB = texture2D(ormB, bbUv);
        vec4 bbO = mix(bbOrmA, bbOrmB, bbW);
        float bbGlow = mix(bbOrmA.r * uGlowA, bbOrmB.r * uGlowB, bbW);
        diffuseColor *= mix(bbColA, bbColB, bbW);
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `float roughnessFactor = clamp(roughness * bbO.g, 0.04, 1.0);`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        /* glsl */ `float metalnessFactor = metalness * bbO.b;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * bbGlow * 1.6;
        totalEmissiveRadiance += uEdge * bbEdge * 2.6;`,
      )
  }
  mat.customProgramCacheKey = () => 'bb-label-v1'
  return mat
}
