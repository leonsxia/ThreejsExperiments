uniform vec3 uColorStart;
uniform vec3 uColorEnd;
uniform float uTime;
uniform float uGlowSpeed;
uniform float uGlowRadius;
uniform float uSpeed1;
uniform float uSpeed2;
uniform float uSharpness;

varying vec2 vUv;

#include '../includes/perlinClassic3D.glsl'

void main()
{
    // displaced uv
    vec2 displacedUv = vUv + perlinClassic3D(vec3(vUv * 5.0, uTime * uSpeed1));

    // perlin noise
    float strength = perlinClassic3D(vec3(displacedUv * 5.0, uTime * uSpeed2));

    // outer glow
    float outerGlow = distance(vUv, vec2(0.5)) * uGlowSpeed - uGlowRadius;
    strength += outerGlow;

    strength += step(- 0.2, strength) * uSharpness;
    strength = clamp(strength, 0.0, 1.0);

    vec3 color = mix(uColorStart, uColorEnd, strength);
    float alpha = clamp(1.0 - outerGlow, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
}