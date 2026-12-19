import { PerspectiveCamera, Scene, WebGPURenderer, TextureLoader, PlaneGeometry, BoxGeometry, TorusKnotGeometry, MeshStandardNodeMaterial, Mesh, DirectionalLight, AmbientLight, Timer, SRGBColorSpace, PCFShadowMap, Color } from 'three/webgpu';
import {
    vec2, vec3, vec4, float,
    checker, uv, screenUV, screenCoordinate, viewportUV, time,
    modelPosition, modelDirection, modelScale,
    positionLocal, positionWorld, positionGeometry, normalLocal, normalWorld, normalView, cameraPosition,
    cameraViewMatrix, modelNormalMatrix, modelWorldMatrix, positionViewDirection, cameraWorldMatrix,
    sin, mx_noise_vec3, vertexStage, color, pow,
    userData, attribute,
    materialColor
} from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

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
    const material = new MeshStandardNodeMaterial({ map: texture });

    // material references
    const pattern = vec3(checker(uv().mul(4)));
    material.colorNode = materialColor.mul(pattern);

    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = - Math.PI * 0.5;
    mesh.receiveShadow = true;
    scene.add(mesh);
}

/**
 * dummy
 */
{
    // const geometry = new BoxGeometry(1, 1, 1, 10, 10, 10);
    const geometry = new TorusKnotGeometry(0.5, 0.24, 128, 32);
    const material = new MeshStandardNodeMaterial();

    // material.colorNode = color(1, 0, 0);

    // position references
    // material.outputNode = vec4(positionLocal, 1);
    // material.outputNode = vec4(positionWorld, 1);
    // material.outputNode = vec4(positionGeometry, 1);

    // uv references
    // material.outputNode = vec4(uv(), 1, 1);

    // normal references
    // material.outputNode = vec4(modelNormalMatrix.mul(normalLocal), 1);
    // material.outputNode = vec4(normalWorld, 1);
    // material.outputNode = vec4(normalView, 1);
    material.outputNode = vec4(vec3(cameraViewMatrix.mul(vec4(normalWorld, 0)).xyz), 1);
    // material.outputNode = vec4(vec3(cameraPosition.sub(positionWorld).dot(normalWorld).sub(1)), 1);
    // material.outputNode = vec4(vec3(pow(cameraPosition.sub(positionWorld).normalize().dot(normalWorld.normalize()).smoothstep(0.8, 0), 2)), 1);

    // screen and viewport references
    // material.outputNode = vec4(screenUV, 1, 1);
    // material.outputNode = vec4(screenCoordinate.div(1000), 1, 1);
    // material.outputNode = vec4(viewportUV, 1, 1);
    // renderer.setViewport(100, 100, sizes.width / 4, sizes.height / 4);

    // model and camera references
    // material.outputNode = vec4(modelPosition, 1);
    // material.outputNode = vec4(modelDirection, 1);
    // material.outputNode = vec4(modelScale, 1);

    // material.outputNode = vec4(userData('foo'), 1);

    // setTimeout(() => {

    //     mesh.userData.foo.set('orange');

    // }, 2000);

    // attributes
    // material.outputNode = vec4(attribute('uv'), 1, 1);
    // material.outputNode = vec4(attribute('position'), 1);    

    const mesh = new Mesh(geometry, material);
    mesh.userData.foo = new Color('#705DF2');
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