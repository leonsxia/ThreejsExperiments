import { Effect, BlendFunction } from 'postprocessing';
import { Uniform, Color } from 'three';

const fragmentShader = /* glsl */`
    uniform float frequency;
    uniform float amplitude;
    uniform float time;
    uniform vec3 color;

    void mainUv(inout vec2 uv)
    {
        uv.y += sin(uv.x * frequency + time) * amplitude;
    }

    void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor)
    {
        outputColor = vec4(color, inputColor.a);
    }
`;

export default class DrunkEffect extends Effect {

    constructor({ frequency, amplitude, color, speed, blendFunction = BlendFunction.DARKEN }) {

        super(
            'DrunkEffect',
            fragmentShader,
            {
                uniforms: new Map([
                    ['frequency', new Uniform(frequency)],
                    ['amplitude', new Uniform(amplitude)],
                    ['speed', new Uniform(speed)],
                    ['color', new Uniform(new Color(color))],
                    ['time', new Uniform(0)]
                ]),
                blendFunction
            }
        );

        // console.log(frequency, amplitude);

    }

    update(renderer, inputBuffer, deltaTime) {

        this.uniforms.get('time').value += deltaTime * this.uniforms.get('speed').value;

    }

};