import { PerspectiveCamera, Scene, WebGPURenderer, TextureLoader, PlaneGeometry, TorusKnotGeometry, MeshStandardNodeMaterial, Mesh, DirectionalLight, AmbientLight, Timer, SRGBColorSpace, PCFShadowMap } from 'three/webgpu';
import { uv, Fn, vec2, vec3, float, int, bool, If, not, and, Discard, Loop } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import {Inspector} from 'three/addons/inspector/Inspector.js';

/**
 * base
 */
// canvas
const canvas = document.querySelector('.threejs');

// scene
const scene = new Scene();

// loader
const textureLoader = new TextureLoader();
const texture = await textureLoader.loadAsync('./uvChecker.png');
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
camera.position.set(5, 4.5, 2.5);
scene.add(camera);

// controls
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1, 0);
controls.enableDamping = true;

/**
 * renderer
 */
const renderer = new WebGPURenderer({
    canvas: canvas,
    antialias: true
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor('#111111');
renderer.inspector = new Inspector();

/**
 * floor
 */
{
    const geometry = new PlaneGeometry(10, 10, 10, 10);
    const material = new MeshStandardNodeMaterial({
        map: texture,
        transparent: true
    });

    const circle = Fn((
        // [coordinates = uv(), center = vec2(0.5), radius = float(0.25), thickness = float(0.02)]
        { coordinates = uv(), center = vec2(0.5), radius = float(0.25), thickness = float(0.02), inverted = bool(false), discarded = bool(false) }
    ) => {

        const distanceToCenter = coordinates.distance(center);
        const lineSDF = distanceToCenter.sub(radius);
        const line = lineSDF.abs().step(thickness.div(2));

        If(inverted.not(), () => {

            line.assign(line.oneMinus());

        });

        // If(line.lessThanEqual(0).and(discarded), () => {

        //     Discard();

        // });
        // Discard(line.lessThanEqual(0).and(discarded));
        line.lessThanEqual(0).and(discarded).discard();
        // and(line.lessThanEqual(0), discarded).discard();

        return line;

    }, {
        coordinates: 'vec2',
        center: 'vec2',
        radius: 'float',
        thickness: 'float',
        inverted: 'bool',
        discarded: 'bool',
        return: 'float'
    });

    const circles = Fn((
        { coordinates = uv(), center = vec2(0.5), radius = float(0.25), thickness = float(0.02), inverted = bool(false), discarded = bool(false), count = int(5), span = float(0.1) }
    ) => {

        const lines = float(0);

        Loop({ start: 0, end: count, type: 'float', condition: '<', name: 'i' }, ({ i }) => {

            lines.addAssign(circle({
                coordinates,
                center,
                radius: radius.add(i.mul(span)),
                thickness,
                inverted: bool(false),
                discarded: bool(false)
            }));

        });

        If(inverted, () => {

            lines.assign(lines.oneMinus());

        });

        lines.lessThanEqual(0).and(discarded).discard();

        return lines;

    });

    // material.colorNode = vec3(circle({
    //     // radius: float(0.1),
    //     inverted: bool(false),
    //     discarded: bool(true)
    // }));
    material.colorNode = vec3(circles({
        radius: float(0.075),
        inverted: bool(false)
        // discarded: bool(true)
    }));

    const fade = uv().sub(0.5).length().smoothstep(0.5, 0.2);
    material.opacityNode = fade;

    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = - Math.PI * 0.5;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const program = await renderer.debug.getShaderAsync(scene, camera, mesh);
    console.log(program.fragmentShader);
}

/**
 * dummy
 */
{
    const geometry = new TorusKnotGeometry(0.5, 0.24, 128, 32);
    const material = new MeshStandardNodeMaterial();

    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.y = 1;
    scene.add(mesh);

    // transform controls
    const transformControls = new TransformControls(camera, canvas);
    transformControls.attach(mesh);
    scene.add(transformControls.getHelper());

    transformControls.addEventListener('dragging-changed', event => {

        controls.enabled = !event.value;

    });

    window.addEventListener('keydown', event => {

        if (event.key === 'g') {

            transformControls.setMode('translate');

        } else if (event.key === 'r') {

            transformControls.setMode('rotate');

        } else if (event.key === 's') {

            transformControls.setMode('scale');

        }

    });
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

const ambientLight = new AmbientLight('#859dff', 1);
scene.add(ambientLight);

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