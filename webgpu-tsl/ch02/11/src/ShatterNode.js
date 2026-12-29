import { Node } from 'three/webgpu';
import {
    uv, viewportCoordinate, viewportSize,
    vec2, vec3, vec4,
    convertToTexture,
    mx_worley_noise_float,
    mx_noise_float,
    nodeObject,
    max,
    color,
    mix,
    sqrt,
    TWO_PI,
    viewportUV,
    texture,
    float,
    int
} from 'three/tsl';
import { voronoi } from './voronoi';

export class ShatterNode extends Node {

    static get type() {

        return 'ShatterNode';

    }

    constructor(textureNode, subdivision, seed, progress, thickness, _color, colorStrength, offsetStrength) {

        super('vec4');

        this.textureNode = textureNode;
        this.subdivision = subdivision;
        this.seed = seed;
        this.progress = progress;
        this.thickness = thickness;
        this.color = _color;
        this.colorStrength = colorStrength;
        this.offsetStrength = offsetStrength;

    }

    setup( /* builder */) {

        const voronoiUv = viewportCoordinate.div(max(viewportSize.x, viewportSize.y));
        const voronoiColor = voronoi(voronoiUv, this.subdivision, this.seed);

        // cracks
        const cracksNoise = mx_noise_float(voronoiUv.mul(5)).remap(- 1, 1, 0, 0.5);
        const cracks = voronoiColor.g.step(this.progress.sub(cracksNoise).mul(this.thickness));
        const cracksColor = this.color.mul(this.colorStrength);

        // offset uv
        // return vec4(voronoiColor.aaa.div(20), 1);
        const goldenRatio = sqrt(5).add(1).div(2);
        const goldenAngle = goldenRatio.mul(TWO_PI);
        const angle = voronoiColor.a.mul(goldenAngle);
        const offset = vec2(angle.cos(), angle.sin()).mul(this.progress);
        const offsetUv = viewportUV.add(offset.mul(this.offsetStrength));

        // return vec4(vec3(mx_worley_noise_float(uv().mul(3))), 1);
        // return vec4(vec3(cracks), 1);
        return mix(
            cracksColor, texture(this.textureNode, offsetUv), cracks
        );

    }

};

export const shatter = (
    node,
    subdivision = float(4),
    seed = int(0),
    progress = float(1),
    thickness = float(0.02),
    _color = color('#ff824d'),
    colorStrength = float(3),
    offsetStrength = float(0.02)
) => {

    return new ShatterNode(
        convertToTexture(node),
        nodeObject(subdivision),
        nodeObject(seed),
        nodeObject(progress),
        nodeObject(thickness),
        typeof _color === 'string' ? color(_color) : _color,
        nodeObject(colorStrength),
        nodeObject(offsetStrength)
    );

};