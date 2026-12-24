import { PerspectiveCamera, Scene, WebGPURenderer, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Timer, DoubleSide } from 'three/webgpu';
import {
    uv
} from 'three/tsl';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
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
camera.position.set(8, 10, 12);
scene.add(camera);

// controls
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 3, 0);
controls.enableDamping = true;

/**
 * renderer
 */
const renderer = new WebGPURenderer({
    canvas: canvas,
    antialias: true
});
renderer.inspector = new Inspector();
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor('#111111');

/**
 * model
 */
const model = await gltfLoader.loadAsync('./bakedModel.glb');
model.scene.getObjectByName('baked').material.map.anisotropy = 8;
scene.add(model.scene);

/**
 * smoke
 */
{
    // geometry
    const geometry = new PlaneGeometry(1, 1, 16, 64);
    geometry.translate(0, 0.5, 0);
    geometry.scale(1.5, 6, 1.5);

    // material
    const material = new MeshBasicNodeMaterial({
        side: DoubleSide,
        transparent: true,
        depthWrite: false
    });

    // mesh
    const mesh = new Mesh(geometry, material);
    mesh.position.y = 1.83;
    scene.add(mesh);
}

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