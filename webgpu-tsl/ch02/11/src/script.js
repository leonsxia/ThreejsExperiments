import { TextureLoader, PerspectiveCamera, Scene, WebGPURenderer, Mesh, MeshStandardNodeMaterial, PlaneGeometry, DirectionalLight, AmbientLight, Timer, PCFShadowMap, SRGBColorSpace, FrontSide, Vector3, MathUtils } from 'three/webgpu';
import {
    uv
} from 'three/tsl';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SkyMesh } from 'three/addons/objects/SkyMesh.js';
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
const gltfLoader = new GLTFLoader();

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
camera.position.set(5, 2.5, 2.5);
scene.add(camera);

// controls
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.25, 0);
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

    scene.add(mesh);
}

/**
 * model
 */
const model = await gltfLoader.loadAsync('./anvil.glb');
model.scene.traverse(object => {

    if (object.isMesh) {

        object.material.side = FrontSide;
        object.material.shadowSide = FrontSide;
        object.castShadow = true;
        object.receiveShadow = true;

    }
});
model.scene.position.y = .001;
scene.add(model.scene);

/**
 * sky
 */
const sky = new SkyMesh();
sky.scale.setScalar(1000);
scene.add(sky);

const effectController = {
    turbidity: 5.5,
    rayleigh: 1.25,
    mieCoefficient: 0.02,
    mieDirectionalG: 0.35,
    elevation: 0.4,
    azimuth: 100,
    cloudCoverage: 0.4,
    cloudDensity: 0.4,
    cloudElevation: 0.5
}

const sun = new Vector3();

const skyChanged = () => {

    sky.rayleigh.value = effectController.rayleigh;
    sky.mieCoefficient.value = effectController.mieCoefficient * effectController.turbidity * .5;
    sky.mieDirectionalG.value = effectController.mieDirectionalG;
    sky.cloudCoverage.value = effectController.cloudCoverage;
    sky.cloudDensity.value = effectController.cloudDensity;
    sky.cloudElevation.value = effectController.cloudElevation;

    const phi = MathUtils.degToRad(90 - effectController.elevation);
    const theta = MathUtils.degToRad(effectController.azimuth);
    sun.setFromSphericalCoords(1, phi, theta);

    sky.sunPosition.value.copy(sun);
};

skyChanged();

// debug
const skyGui = renderer.inspector.createParameters('Sky').close();

skyGui.add(effectController, 'turbidity', 0.0, 20.0, 0.1).onChange(skyChanged);
skyGui.add(effectController, 'rayleigh', 0.0, 4, 0.001).onChange(skyChanged);
skyGui.add(effectController, 'mieCoefficient', 0.0, 0.1, 0.001).onChange(skyChanged);
skyGui.add(effectController, 'mieDirectionalG', 0.0, 1, 0.001).onChange(skyChanged);
skyGui.add(effectController, 'elevation', - 10, 90, 0.1).onChange(skyChanged);
skyGui.add(effectController, 'azimuth', - 180, 180, 0.1).onChange(skyChanged);

/**
 * lights
 */
const directionalLight = new DirectionalLight('#ffffff', 3);
directionalLight.castShadow = true;
directionalLight.position.set(2, 1, - 0.75).normalize().multiplyScalar(10);
directionalLight.shadow.camera.near = .01;
directionalLight.shadow.camera.far = 30;
directionalLight.shadow.radius = 5;
directionalLight.shadow.normalBias = .1;
scene.add(directionalLight);

const ambientLight = new AmbientLight('#859dff', .75);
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