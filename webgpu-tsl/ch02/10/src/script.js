import { PerspectiveCamera, Scene, WebGPURenderer, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Timer, DoubleSide } from 'three/webgpu';
import {
    uv, Fn, vec2, vec3, positionLocal, positionGeometry, rotate, time, float, min, mul,
    mx_noise_vec3, mx_noise_float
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
        depthWrite: false,
        // wireframe: true,
        color: '#7e583a'
    });

    // position
    material.positionNode = Fn(() => {

        // const newPosition = positionGeometry.toVar();
        const newPosition = positionLocal;
        
        // twist
        const angle = positionLocal.y
            .mul(0.3)   // frequency
            .sub(time.mul(0.2)) // speed
            .sin()
            .mul(3);    // amplitude
        newPosition.xz.assign(rotate(newPosition.xz, angle));

        // wind
        const windCoordinates = newPosition
            .sub(vec3(0, time.mul(0.3), 0))
            .mul(0.4);  // frequency
        const windStrength = uv().y.mul(5);

        const wind = mx_noise_vec3(windCoordinates).mul(windStrength);
        newPosition.addAssign(wind);

        return newPosition;

    })();

    // opacity
    const smoke = mx_noise_float(
        uv()
        .mul(vec2(3, 2))    // frequency
        .sub(vec2(0, time.mul(0.1)))    // animate
    );
    // const edgeFade = uv().y.mul(10);
    // const edgeFade = uv().y.oneMinus();
    const edgeFade = min(
        uv().y.mul(10),             // bottom
        uv().y.oneMinus(),          // top
        uv().x.mul(5),              // left
        uv().x.oneMinus().mul(5)    // right
    );
    material.opacityNode = mul(smoke, edgeFade).clamp(0, 1);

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