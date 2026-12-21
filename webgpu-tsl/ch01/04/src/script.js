import { PerspectiveCamera, Scene, WebGPURenderer, TextureLoader, PlaneGeometry, TorusKnotGeometry, MeshStandardNodeMaterial, Mesh, DirectionalLight, AmbientLight, Timer, SRGBColorSpace, PCFShadowMap } from 'three/webgpu';
import { uv } from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { Inspector } from 'three/addons/inspector/Inspector.js';
import TSLGraphEditor from 'three/addons/inspector/extensions/tsl-graph/TSLGraphEditor.js';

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
    // forceWebGL: true
});
renderer.inspector = new Inspector();
renderer.inspector.addTab(new TSLGraphEditor());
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
    material.userData.graphId = 'floor-physical';

    const fade = uv().sub(0.5).length().smoothstep(0.5, 0.2)
        .toVar('fade')
        .debug()
        .toInspector('FloorFade');
    material.opacityNode = fade;

    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = - Math.PI * 0.5;
    mesh.receiveShadow = true;
    scene.add(mesh);

    // const program = await renderer.debug.getShaderAsync(scene, camera, mesh);
    // console.log(program.vertexShader);
    // console.log(program.fragmentShader);
}

/**
 * Torus
 */
{
    const geometry = new TorusKnotGeometry(0.5, 0.24, 128, 32);
    const material = new MeshStandardNodeMaterial();
    material.userData.graphId = 'torus-physical';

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

    // tweaks
    const gui = renderer.inspector.createParameters('Torus');
    gui.add(material, 'roughness', 0, 1);
    gui.add(material, 'metalness', 0, 1);
    gui.addColor(material, 'color');
    gui.add(material, 'wireframe');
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