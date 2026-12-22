import { PerspectiveCamera, Scene, WebGPURenderer, TextureLoader, PlaneGeometry, TorusKnotGeometry, BoxGeometry, MeshStandardNodeMaterial, Mesh, DirectionalLight, AmbientLight, Timer, SRGBColorSpace, PCFShadowMap } from 'three/webgpu';
import {
    uv, time,
    sin, remap, hash, rand,
    vec2, vec3, float,
    mx_noise_float, mx_noise_vec3, positionWorld, positionLocal, rotate
} from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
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

    // material.colorNode = time.sin().remap(-1, 1, 0, 1); // time.sin().mul(0.5).add(0.5); // sin(time);
    // const pattern = hash(uv().x.mul(100));
    const glitch = {
        frequency: 1,
        scale: 100
    };

    const glitchFn = () => {

        const seed = rand(vec2(time.mul(glitch.frequency).floor()));
        const pattern = rand(uv().add(seed).mul(glitch.scale).floor());
        // material.opacityNode = pattern.mul(fade);
        material.colorNode = vec3(pattern);
        material.needsUpdate = true;

    }

    glitchFn();

    // tweaks
    const gui = renderer.inspector.createParameters('Glitch Noise');
    gui.add(glitch, 'frequency', 0, 200, .1).onChange(glitchFn);
    gui.add(glitch, 'scale', 0, 300, .1).onChange(glitchFn);

    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = - Math.PI * 0.5;
    mesh.receiveShadow = true;
    scene.add(mesh);
}

/**
 * torus
 */
{
    const geometry = new TorusKnotGeometry(0.5, 0.24, 128, 32);
    // const geometry = new BoxGeometry();
    const material = new MeshStandardNodeMaterial();

    // const noise = mx_noise_float(uv().mul(vec2(50, 10)));
    // const noise = mx_noise_float(positionWorld.mul(4));
    // material.colorNode = vec3(noise);
    const noise = mx_noise_vec3(positionWorld.mul(10));
    material.colorNode = noise;

    const angle = time.add(positionLocal.y).sin();
    const newXZ = rotate(positionLocal.xz, angle);
    material.positionNode = vec3(
        newXZ.x,
        positionLocal.y,
        newXZ.y
    );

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