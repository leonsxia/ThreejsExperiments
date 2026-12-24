import {
    TextureLoader, PerspectiveCamera, Scene, CineonToneMapping,
    WebGPURenderer, RenderPipeline,
    Mesh, MeshStandardNodeMaterial, MeshNormalMaterial, BoxGeometry,
    DirectionalLight, AmbientLight,
    Timer, PCFShadowMap
} from 'three/webgpu';
import {
    pass
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Inspector } from 'three/addons/inspector/Inspector.js';

/**
 * base
 */
// canvas
const canvas = document.querySelector('.threejs');

// scene
const scene = new Scene();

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
camera.position.set(0, 0, 16);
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
renderer.toneMapping = CineonToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor('#252028');
// await renderer.init();

/**
 * post-processing
 */
const renderPipeline = new RenderPipeline(renderer);
const scenePass = pass(scene, camera);
const scenePassColor = scenePass.getTextureNode('output');
const bloomPass = bloom(scenePassColor);
bloomPass.threshold.value = 0;
bloomPass.strength.value = 0.15;

renderPipeline.outputNode = scenePassColor.add(bloomPass);

// debug
const bloomGui = renderer.inspector.createParameters('Bloom').close();
bloomGui.add(bloomPass.threshold, 'value', 0, 2, .01).name('threshold');
bloomGui.add(bloomPass.strength, 'value', 0, 2, .01).name('strength');

/**
 * lights
 */
const directionalLight = new DirectionalLight('#ffffff', 0.3);
directionalLight.castShadow = true;
directionalLight.position.set(1, 1, 0.75).normalize().multiplyScalar(8);
directionalLight.shadow.camera.far = 16;
directionalLight.shadow.camera.top = 8;
directionalLight.shadow.camera.bottom = - 8;
directionalLight.shadow.camera.left = - 8;
directionalLight.shadow.camera.right = 8;
directionalLight.shadow.mapSize.set(2048, 2048);
directionalLight.shadow.radius = 30;
directionalLight.shadow.normalBias = - 0.1;
scene.add(directionalLight);

const ambientLight = new AmbientLight('#e8b8ff', .08);
scene.add(ambientLight);

// debug
const lightGui = renderer.inspector.createParameters('Lights').close();
lightGui.addColor(directionalLight, 'color').name('directionalColor');
lightGui.add(directionalLight, 'intensity', 0, 5, .01).name('directionalIntensity');

lightGui.addColor(ambientLight, 'color').name('ambientColor');
lightGui.add(ambientLight, 'intensity', 0, 5, .01).name('ambientIntensity');

/**
 * dummy
 */
const dummy = new Mesh(
    new BoxGeometry(),
    new MeshNormalMaterial()
);
scene.add(dummy);

/**
 * animate
 */
const timer = new Timer();
timer.connect(document);

const tick = () => {

    timer.update();
    const delta = timer.getDelta();

    controls.update();

    // renderer.render(scene, camera);
    renderPipeline.render();

};

renderer.setAnimationLoop(tick);

console.log(renderer.backend);