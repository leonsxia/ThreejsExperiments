import {
    TextureLoader, PerspectiveCamera, Scene, ACESFilmicToneMapping,
    WebGPURenderer, RenderPipeline,
    Raycaster, Plane,
    Mesh, MeshStandardNodeMaterial, MeshStandardMaterial, PlaneGeometry, BoxGeometry, IcosahedronGeometry,
    DirectionalLight, AmbientLight, FrontSide,
    Timer, PCFShadowMap, Vector2, Vector3, MathUtils,
    AnimationMixer
} from 'three/webgpu';
import {
    pass
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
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
 * cursor
 */
const raycaster = new Raycaster();
const cursor = new Vector2();
const intersectionPlane = new Plane(
    new Vector3(0, 1, 0),
    0
);
window.addEventListener('pointermove', event => {

    cursor.x = (event.clientX / sizes.width) * 2 - 1;
    cursor.y = - (event.clientY / sizes.height) * 2 + 1;

});

/**
 * camera
 */
// base camera
const camera = new PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100);
camera.position.set(- 3, 3.25, 5.5);
camera.layers.enableAll();
scene.add(camera);

// controls
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.5, 0);
controls.enableDamping = true;

/**
 * renderer
 */
const renderer = new WebGPURenderer({
    canvas: canvas,
    antialias: true
});
renderer.inspector = new Inspector();
renderer.toneMapping = ACESFilmicToneMapping;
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
bloomPass.strength.value = 0.05;

renderPipeline.outputNode = scenePassColor.add(bloomPass);

// debug
const bloomGui = renderer.inspector.createParameters('Bloom').close();
bloomGui.add(bloomPass.threshold, 'value', 0, 2, .01).name('threshold');
bloomGui.add(bloomPass.strength, 'value', 0, 2, .01).name('strength');

/**
 * sky
 */
const sky = new SkyMesh();
sky.scale.setScalar(1000);
scene.add(sky);

const effectController = {
    turbidity: 0.4,
    rayleigh: 0.025,
    mieCoefficient: 0.006,
    mieDirectionalG: 0.38,
    elevation: 14.5,
    azimuth: 126.9,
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
const directionalLight = new DirectionalLight('#ffffff', 6);
directionalLight.castShadow = true;
directionalLight.position.set(1, 0.05, - 0.75).normalize().multiplyScalar(10);
directionalLight.shadow.camera.top = 7;
directionalLight.shadow.camera.bottom = - 7;
directionalLight.shadow.camera.left = - 7;
directionalLight.shadow.camera.right = 7;
directionalLight.shadow.camera.near = 0.01;
directionalLight.shadow.camera.far = 30;
directionalLight.shadow.radius = 5;
directionalLight.shadow.normalBias = .1;
scene.add(directionalLight);

const ambientLight = new AmbientLight('#00aaff', 1.65);
scene.add(ambientLight);

// debug
const lightsGui = renderer.inspector.createParameters('Lights').close();
lightsGui.addColor(directionalLight, 'color').name('directionalColor');
lightsGui.add(directionalLight.position, 'y', 0, 2, .01).name('directionalY');
lightsGui.add(directionalLight, 'intensity', 0, 10, .01).name('directionalIntensity');

lightsGui.addColor(ambientLight, 'color').name('ambientColor');
lightsGui.add(ambientLight, 'intensity', 0, 5, .01).name('ambientIntensity');

/**
 * objects
 */
const objectsOptions = {
    wireframe: false,
    animated: true
};

// box
const box = new Mesh(
    new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ wireframe: objectsOptions.wireframe, color: '#f5f5f5' })
);
box.castShadow = true;
box.receiveShadow = true;
box.material.shadowSide = FrontSide;
scene.add(box);

// sphere
const sphere = new Mesh(
    new IcosahedronGeometry(0.65, 1),
    new MeshStandardMaterial({ wireframe: objectsOptions.wireframe, color: '#f5f5f5' })
);
sphere.castShadow = true;
sphere.receiveShadow = true;
sphere.material.shadowSide = FrontSide;
scene.add(sphere);

// Michelle
const model = await gltfLoader.loadAsync('./Michelle.glb');
const michelle = model.scene;
const michelleMesh = michelle.children[0].children[0];
michelleMesh.material.side = FrontSide;
michelleMesh.material.wireframe = objectsOptions.wireframe;
michelleMesh.castShadow = true;
michelleMesh.receiveShadow = true;
michelle.scale.setScalar(2);
scene.add(michelle);

const mixer = new AnimationMixer(model.scene);
const action = mixer.clipAction(model.animations[0]);
action.play();

// debug
const objectsGui = renderer.inspector.createParameters('Objects');
objectsGui.add(objectsOptions, 'wireframe').onChange(value => {
    
    box.material.wireframe = value;
    sphere.material.wireframe = value;
    michelleMesh.material.wireframe = value;

});
objectsGui.add(objectsOptions, 'animated');

/**
 * animate
 */
const timer = new Timer();
timer.connect(document);

const tick = () => {

    timer.update();
    const elapsed = timer.getElapsed();
    const delta = timer.getDelta();

    controls.update();

    // cursor + raycaster
    raycaster.setFromCamera(cursor, camera);
    const intersect = new Vector3();
    raycaster.ray.intersectPlane(intersectionPlane, intersect);

    // animate objects
    if (objectsOptions.animated) {

        box.position.x = Math.cos(elapsed * 0.6) * 2;
        box.position.z = Math.sin(elapsed * 0.6) * 2;
        box.position.y = 0.75;
        box.rotation.x = elapsed;
        box.rotation.z = elapsed * 1.23;

        mixer.update(delta);

    }

    // const dx = intersect.x - sphere.position.x;
    // const lerpX = Math.abs(dx) * delta * 3;
    // sphere.position.x += dx > 0 ? Math.min(dx, lerpX) : dx < 0 ? - Math.min(- dx, lerpX) : 0;
    sphere.position.x += (intersect.x - sphere.position.x) * delta * 3;
    sphere.position.y = 0.5;
    sphere.position.z += (intersect.z - sphere.position.z) * delta * 3;

    // renderer.render(scene, camera);
    renderPipeline.render();

};

renderer.setAnimationLoop(tick);

console.log(renderer.backend);