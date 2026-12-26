import * as THREE from "three";

const PLAIN = /(#else\s+)float getShadow\( sampler2D shadowMap[\s\S]*?\n(\s*#endif\s+#if NUM_SUN_LIGHT_SHADOWS > 0)/;

const light = typeof window !== "undefined" && window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
const [SEARCH, TAPS] = light ? [8, 14] : [14, 26];

const TRACE = /* glsl */ `
    vec2 shadowDisk( int index, int total, float spin ) {
      float reach = ( float( index ) + 0.5 ) / float( total );
      float angle = float( index ) * 2.399963229728653 + spin;
      return vec2( cos( angle ), sin( angle ) ) * reach;
    }

    float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
      vec3 spot = shadowCoord.xyz / shadowCoord.w;
      vec3 across = dFdx( spot );
      vec3 down = dFdy( spot );
      spot.z += shadowBias;
      if ( spot.x < 0.0 || spot.x > 1.0 || spot.y < 0.0 || spot.y > 1.0 || spot.z > 1.0 ) return 1.0;

      float area = across.x * down.y - across.y * down.x;
      vec2 slope = vec2( down.y * across.z - across.y * down.z, across.x * down.z - down.x * across.z );
      slope = abs( area ) > 1e-14 ? clamp( slope / area, vec2( -3.0 ), vec2( 3.0 ) ) : vec2( 0.0 );

      vec2 texel = 1.0 / shadowMapSize;
      float spread = shadowRadius;
      vec2 shape = vec2( 1.0, shadowMapSize.x / shadowMapSize.y );
      float spin = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.283185307179586;
      float widest = max( spread * 0.22, texel.x * 2.0 );

      float depths = 0.0;
      float found = 0.0;
      for ( int i = 0; i < ${SEARCH}; i ++ ) {
        vec2 offset = shadowDisk( i, ${SEARCH}, spin ) * widest * shape;
        float depth = texture2D( shadowMap, spot.xy + offset ).r;
        float hit = step( depth, spot.z + dot( slope, offset ) - dot( abs( slope ), texel ) );
        depths += depth * hit;
        found += hit;
      }
      if ( found < 0.5 ) return 1.0;
      if ( found > float( ${SEARCH} ) - 0.5 ) return 1.0 - shadowIntensity;

      float gap = max( spot.z - depths / found, 0.0 );
      float penumbra = clamp( gap * spread, texel.x * 1.1, widest );
      float lit = 0.0;
      for ( int i = 0; i < ${TAPS}; i ++ ) {
        vec2 offset = shadowDisk( i, ${TAPS}, spin );
        offset = offset / sqrt( max( length( offset ), 1e-4 ) ) * penumbra * shape;
        lit += step( spot.z + dot( slope, offset ) - dot( abs( slope ), texel ), texture2D( shadowMap, spot.xy + offset ).r );
      }
      return mix( 1.0, lit / float( ${TAPS} ), shadowIntensity );
    }

`;

const chunk = THREE.ShaderChunk.shadowmap_pars_fragment;
const patched = chunk.includes("shadowDisk") || PLAIN.test(chunk);
if (!chunk.includes("shadowDisk")) THREE.ShaderChunk.shadowmap_pars_fragment = chunk.replace(PLAIN, (_, open, close) => `${open.trimEnd()}\n${TRACE}\n${close}`);

export const SOFT_SHADOWS = { type: patched ? THREE.BasicShadowMap : THREE.PCFShadowMap };

export const penumbra = (reach: number, width: number, softness: number) => reach * softness / width;

export const WARM_UP_MS = 7000;
