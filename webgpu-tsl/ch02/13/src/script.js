import {
    TextureLoader, PerspectiveCamera, Scene,
    WebGPURenderer,
    Mesh, MeshStandardNodeMaterial, PlaneGeometry,
    DirectionalLight, AmbientLight,
    Timer, PCFShadowMap, SRGBColorSpace
} from 'three/webgpu';
import {
    uv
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
camera.position.set(2, 2.5, 4 * 1.25);
scene.add(camera);

// controls
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.75, 0);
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
    const diffuseMap = await textureLoader.loadAsync('./floor-color.jpg');
    diffuseMap.colorSpace = SRGBColorSpace;

    const mesh = new Mesh(
        new PlaneGeometry(10, 10),
        new MeshStandardNodeMaterial({ map: diffuseMap, transparent: true })
    );
    mesh.material.opacityNode = uv().sub(0.5).length().smoothstep(0.5, 0.2);
    mesh.rotation.x = - Math.PI * .5;
    mesh.receiveShadow = true;
    mesh.renderOrder = - 1;

    scene.add(mesh);
}

/**
 * lights
 */
const directionalLight = new DirectionalLight('#ffc799', 4);
directionalLight.castShadow = true;
directionalLight.position.set(4, 2, 1).normalize().multiplyScalar(10);
directionalLight.shadow.radius = 5;
directionalLight.shadow.normalBias = .1;
scene.add(directionalLight);

const ambientLight = new AmbientLight('#859dff', 0.5);
scene.add(ambientLight);

// debug
const lightGui = renderer.inspector.createParameters('Lights').close();
lightGui.addColor(directionalLight, 'color').name('directionalColor');
lightGui.add(directionalLight, 'intensity', 0, 5, .01).name('directionalIntensity');

lightGui.addColor(ambientLight, 'color').name('ambientColor');
lightGui.add(ambientLight, 'intensity', 0, 5, .01).name('ambientIntensity');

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