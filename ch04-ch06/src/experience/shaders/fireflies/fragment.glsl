uniform vec3 uColor;

void main()
{
    // light point
    float strength = distance(gl_PointCoord, vec2(0.5));
    strength = 0.05 / strength - 0.1;

    gl_FragColor = vec4(uColor, strength);
    #include <colorspace_fragment>
}