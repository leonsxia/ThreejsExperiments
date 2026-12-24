import {
    TextureLoader, PerspectiveCamera, Scene, CineonToneMapping,
    WebGPURenderer, RenderPipeline,
    Mesh, MeshStandardNodeMaterial, PlaneGeometry,
    DirectionalLight, AmbientLight,
    Timer, PCFShadowMap
} from 'three/webgpu';
import {
    color, mix, pass, uniform, uv, vec2, vec4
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
camera.position.set(0, 0, 4);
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
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor('#111111');
// await renderer.init();

/**
 * post-processing
 */
const renderPipeline = new RenderPipeline(renderer);
const scenePass = pass(scene, camera);
const scenePassColor = scenePass.getTextureNode('output');
const bloomPass = bloom(scenePassColor);
bloomPass.threshold.value = 0;
bloomPass.strength.value = 0.25;

renderPipeline.outputNode = scenePassColor.add(bloomPass);

// debug
const bloomGui = renderer.inspector.createParameters('Bloom').close();
bloomGui.add(bloomPass.threshold, 'value', 0, 2, .01).name('threshold');
bloomGui.add(bloomPass.strength, 'value', 0, 2, .01).name('strength');

/**
 * title
 */
{
    const alphaMap = await textureLoader.loadAsync('./clair-obscur-title.png');
    // mesh
    const title = new Mesh(
        new PlaneGeometry(2, 1),
        new MeshStandardNodeMaterial({
            transparent: true,
            alphaMap
        })
    );
    title.position.z = - 0.05;
    title.receiveShadow = true;
    scene.add(title);

    // color
    const colorA = uniform(color('#ffdfb3'));
    const colorB = uniform(color('#bb4c30'));
    const centerDistance = uv().sub(vec2(0.5, 0.6)).length().mul(1.5).min(1);
    const colorMix = mix(colorA, colorB, centerDistance);
    title.material.colorNode = vec4(colorMix, 1);

    // debug
    const titleGui = renderer.inspector.createParameters('Title').close();
    titleGui.addColor(colorA, 'value').name('colorA');
    titleGui.addColor(colorB, 'value').name('colorB');
}

/**
 * lights
 */
const directionalLight = new DirectionalLight('#ffffff', 3);
directionalLight.castShadow = true;
directionalLight.position.set(1, 1, 0.75).normalize().multiplyScalar(5);
directionalLight.shadow.camera.far = 10;
directionalLight.shadow.mapSize.set(2048, 2048);
directionalLight.shadow.radius = 2;
directionalLight.shadow.normalBias = - 0.1;
scene.add(directionalLight);

const ambientLight = new AmbientLight('#ffffff', .05);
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

    // renderer.render(scene, camera);
    renderPipeline.render();

};

renderer.setAnimationLoop(tick);

console.log(renderer.backend);