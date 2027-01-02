import { AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial } from 'three'

// Integrate a soft cone of illuminated mist behind the object, in model space.
// The opaque model occludes the beam. No postprocessing buffer or second render.
export function volume(compact: boolean) {
  return new Mesh(new PlaneGeometry(8, 9), new ShaderMaterial({
    transparent: true, blending: AdditiveBlending, depthWrite: false,
    uniforms: { phase: {value:0}, intensity: {value:0} },
    defines: { STEPS: compact ? 3 : 7 },
    vertexShader: `
      varying vec3 samplePos, ray;
      void main(){
        samplePos = position;
        vec4 view = modelViewMatrix * vec4(position,1.);
        ray = view.xyz * mat3(modelViewMatrix);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      varying vec3 samplePos, ray;
      uniform float phase, intensity;
      void main(){
        vec3 dir = normalize(ray);
        vec3 axis = normalize(vec3(.34 + .06*sin(phase),1.,.12));
        vec3 lamp = vec3(1.52,4.65,-1.5);
        float fog = 0.;
        for(int i=0; i<STEPS; i++){
          vec3 p = samplePos + dir * (float(i)+.5) * (3./float(STEPS));
          vec3 d = lamp - p;
          float h = dot(d,axis);
          vec3 radial = d - axis*h;
          float radius = .14 + .26*h;
          float streak = .8 + .2*cos(16.*radial.x/radius+.7*phase);
          fog += exp(-dot(radial,radial)/(radius*radius))*streak;
        }
        vec2 edge = smoothstep(vec2(0.),vec2(.38),1.-abs(samplePos.xy/vec2(4.,4.5)));
        float bloom = exp(-.44*dot(samplePos.xy,samplePos.xy));
        vec3 rgb = vec3(.19,.51,1.)*fog/float(STEPS) + vec3(.28,.16,.84)*bloom;
        gl_FragColor = vec4(rgb, intensity * edge.x * edge.y);
      }`
  }))
}
