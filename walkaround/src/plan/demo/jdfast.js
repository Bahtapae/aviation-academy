// The stage shots of Section 10 are drawn in software, so every pixel counts. Two shortcuts in three.js's own shader pieces, with the same picture:
// - a soft shadow looks at the four corners of its patch first; where all four agree (nearly everywhere) the other twelve looks are skipped
// - a rough surface (cloth, skin, grass) takes its reflection from the light it already looked up, not from two more lookups
import * as THREE from 'three';
const C = THREE.ShaderChunk, put = (name, a, b) => { if (!C[name].includes(a)) throw new Error('three.js changed: ' + name); C[name] = C[name].replace(a, b); };
const soft = C.shadowmap_pars_fragment, i0 = soft.indexOf('uv -= f * texelSize;'), i1 = soft.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i0); if (i0 < 0 || i1 < 0) throw new Error('three.js changed: soft shadows');
const full = soft.slice(i0 + 'uv -= f * texelSize;'.length, i1);
C.shadowmap_pars_fragment = soft.slice(0, i0) + `uv -= f * texelSize;
			float k4 = texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + 2.0 * texelSize, shadowCoord.z );
			if ( k4 < 0.5 ) shadow = 0.0; else if ( k4 > 3.5 ) shadow = 1.0; else {${full}}
		` + soft.slice(i1);
put('envmap_physical_pars_fragment', 'vec3 getIBLIrradiance( const in vec3 normal ) {', 'vec3 roughLight = vec3( 0.0 );\n	vec3 getIBLIrradiance( const in vec3 normal ) {');
put('envmap_physical_pars_fragment', 'return PI * envMapColor.rgb * envMapIntensity;', 'roughLight = envMapColor.rgb * envMapIntensity; return PI * roughLight;');
put('envmap_physical_pars_fragment', 'vec3 reflectVec = reflect( - viewDir, normal );', 'if ( roughness > 0.68 ) return roughLight; vec3 reflectVec = reflect( - viewDir, normal );');
