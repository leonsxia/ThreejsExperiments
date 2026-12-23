import { PerspectiveCamera, Scene, WebGPURenderer, TextureLoader, PlaneGeometry, TorusKnotGeometry, MeshStandardNodeMaterial, Mesh, DirectionalLight, AmbientLight, Timer, SRGBColorSpace, PCFShadowMap, Color, Float32BufferAttribute } from 'three/webgpu';
import { uv, uniform, uniformArray, time, vec2,
    positionWorld, color, attribute, bufferAttribute
} from 'three/tsl';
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
    const count = geometry.getAttribute('position').count;
    const randomArr = [];

    for (let i = 0; i < count; i++) {

        randomArr[i] = Math.random();

    }

    const randomBuffer = new Float32BufferAttribute(randomArr, 1);
    // geometry.setAttribute('aRandom', randomBuffer);

    const material = new MeshStandardNodeMaterial({
        map: texture,
        transparent: true
    });

    const fade = uv().sub(0.5).length().smoothstep(0.5, 0.2);
    material.opacityNode = fade;

    // const aRandom = attribute('aRandom');
    const aRandom = bufferAttribute(randomBuffer, 'float');
    material.colorNode = aRandom;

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
    const material = new MeshStandardNodeMaterial();

    const frequencies = uniform(vec2(2, 0.25));
    // const uColor = uniform(color('crimson'));
    const uColor = uniform(new Color('crimson'));
    const uColors = uniformArray([
        new Color('#0b5d79'),
        new Color('#5ed6c2'),
        new Color('#feedaa'),
        new Color('#fc8f74'),
        new Color('#cf2c65')
    ]);
    const pattern = positionWorld.y
        .mul(frequencies.x)
        .sub(time.mul(frequencies.y))
        .fract()
        .mul(uColors.array.length)
        .floor()
        .toInt();
    // material.colorNode = uColor.mul(pattern);
    material.colorNode = uColors.element(pattern);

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
    const gui = renderer.inspector.createParameters('Torus Knot');
    gui.add(frequencies.value, 'x', 0, 10, .01).name('positionFrequency');
    gui.add(frequencies.value, 'y', 0, 10, .01).name('timeFrequency');
    // gui.addColor(uColor, 'value').name('color');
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