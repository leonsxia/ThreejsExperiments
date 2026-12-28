import { PerspectiveCamera, Scene, WebGPURenderer, TextureLoader, PlaneGeometry, CircleGeometry, MeshStandardNodeMaterial, MeshBasicNodeMaterial, Mesh, DirectionalLight, AmbientLight, Timer, SRGBColorSpace, PCFShadowMap } from 'three/webgpu';
import {
    uv, vec2, vec3, fract, add, checker, distance, atan, PI, TWO_PI, rand, hash, time, cos, mul, Fn, color, mix,
    mx_noise_float, mx_worley_noise_float, parallaxUV
} from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Inspector } from 'three/addons/inspector/Inspector.js';

/**
 * base
 */
// canvas
const canvas = document.querySelector('.threejs');

// scene
const scene = new Scene();

// loader
const textureLoader = new TextureLoader();
const texture = await textureLoader.loadAsync('./floor-color.jpg');
texture.colorSpace = SRGBColorSpace;

/**
 * sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
};

window.addEventListener('resize', () => {

    // update sizes
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;

    // update camera
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    // update renderer
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

});

/**
 * camera
 */
// base camera
const camera = new PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100);
camera.position.set(1.25, 2, 4);
scene.add(camera);

// controls
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0, 0);
controls.enableDamping = true;

/**
 * renderer
 */
const renderer = new WebGPURenderer({
    canvas: canvas,
    antialias: true
});
renderer.inspector = new Inspector();
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor('#111111');

/**
 * floor
 */
{
    const geometry = new PlaneGeometry(10, 10, 10, 10);
    const material = new MeshStandardNodeMaterial({
        map: texture,
        transparent: true
    });

    const fade = uv().sub(0.5).length().smoothstep(0.5, 0.2);
    material.opacityNode = fade;

    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = - Math.PI * 0.5;
    mesh.receiveShadow = true;
    scene.add(mesh);
}

/**
 * Patterns
 */
{
    // const geometry = new PlaneGeometry(2, 2, 1, 1);
    const geometry = new CircleGeometry(2, 32);
    const material = new MeshBasicNodeMaterial();

    // pattern 1
    material.colorNode = vec3(uv(), 1);

    // pattern 2
    material.colorNode = vec3(uv().x);

    // pattern 3
    material.colorNode = vec3(uv().x.mul(10).mod(1));
    material.colorNode = vec3(uv().x.mul(10).fract());
    material.colorNode = vec3(fract(uv().x.mul(10)));

    // pattern 4
    material.colorNode = vec3(uv().x.mul(10).fract().step(0.5)).add(vec3(uv().y.mul(10).fract().step(0.5))).sub(1).abs().oneMinus();
    material.colorNode = vec3(
        add(
            uv().x.mul(10).fract().step(0.5),
            uv().y.mul(10).fract().step(0.5)
        ).sub(1).abs().oneMinus()
    );
    material.colorNode = vec3(checker(uv().mul(10)));

    // pattern 5
    material.colorNode = vec3(distance(uv(), vec2(0.5)));
    material.colorNode = vec3(uv().distance(vec2(0.5)));
    material.colorNode = vec3(uv().sub(0.5).length());
    material.colorNode = vec3(uv().distance(0.5));

    // pattern 6
    const polarUv = uv().sub(0.5);
    const angle = atan(polarUv.x, polarUv.y);
    material.colorNode = vec3(angle);
    material.colorNode = vec3(angle.add(PI).div(TWO_PI));
    material.colorNode = vec3(angle.remap(PI.negate(), PI, 0, 1));

    // pattern 7
    const subdivision = 10;
    const gridUv = uv().mul(subdivision).floor();    
    const random = hash(gridUv.x.mul(subdivision).add(gridUv.y));
    material.colorNode = vec3(gridUv.div(10), 0);
    material.colorNode = vec3(random);
    material.colorNode = vec3(rand(gridUv));

    // pattern 8
    const perlinUv = uv().mul(5);
    const perlinNoise = mx_noise_float(perlinUv);
    material.colorNode = vec3(perlinNoise.mul(5).add(time).fract().step(0.8));

    // pattern 9
    const palette = Fn(([t, a, b, c, d]) => {
        return a.add(b.mul(cos(mul(6.283185, c.mul(t).add(d)))))
    }, { t: 'float', a: 'vec3', b: 'vec3', c: 'vec3', d: 'vec3', return: 'vec3' });
    const worleyUv = uv().mul(10);
    const worleyNoise = mx_worley_noise_float(vec3(worleyUv, time)).pow(2);
    material.colorNode = vec3(worleyNoise);
    material.colorNode = palette(
        worleyNoise,
        vec3(0.5, 0.3, 0.4),
        vec3(0.9, 0.5, 0.4),
        vec3(1.0, 1.0, 1.0),
        vec3(0.0, 0.1, 0.2)
    );

    // pattern 10
    const depthUv = parallaxUV(uv(), 0.5).xy;
    const causticsInput = vec3(depthUv.mul(6), time.mul(0.3));
    const causticsNoise = mx_worley_noise_float(causticsInput).pow(6);
    const depthColor = mix(color('#1b3956'), color('#11eeff'), causticsNoise);

    const foamInput = vec3(uv().mul(5), time.mul(0.1));
    const foamNoise = mx_noise_float(foamInput);
    const foamMask = foamNoise.abs().step(0.05).oneMinus();
    const foamColor = color('#e5f7ff');

    const lilyPadInput = uv().mul(4).add(6);
    const lilyPadNoise = mx_worley_noise_float(lilyPadInput);
    const lilyPadMask = lilyPadNoise.step(0.4).oneMinus();
    const lilyPadColor = mix(color('#d7e689'), color('#329a89'), lilyPadNoise.div(0.4));

    let final = mix(depthColor, foamColor, foamMask);
    final = mix(final, lilyPadColor, lilyPadMask);

    material.colorNode = final;

    const mesh = new Mesh(geometry, material);
    // mesh.castShadow = true;
    // mesh.receiveShadow = true;
    // mesh.position.y = 1;
    mesh.rotation.x = - Math.PI * .5;
    mesh.position.y = 0.01;
    scene.add(mesh);
}

/**
 * light
 */
const directionalLight = new DirectionalLight('#ffffff', 4.5);
directionalLight.castShadow = true;
directionalLight.position.set(2, 0.75, - 1).normalize().multiplyScalar(10);
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.camera.top = 10;
directionalLight.shadow.camera.bottom = - 10;
directionalLight.shadow.camera.left = - 10;
directionalLight.shadow.camera.right = 10;
directionalLight.shadow.camera.near = 0.01;
directionalLight.shadow.camera.far = 20;
directionalLight.shadow.radius = 3;
directionalLight.shadow.normalBias = 0.1;
scene.add(directionalLight);

/**
 * animate
 */
const timer = new Timer();
timer.connect(document);

const tick = () => {

    timer.update();
    const delta = timer.getDelta();

    controls.update();

    renderer.render(scene, camera);

};

renderer.setAnimationLoop(tick);

console.log(renderer.backend);