import { PerspectiveCamera, Scene, WebGPURenderer, TextureLoader, PlaneGeometry, TorusKnotGeometry, BoxGeometry, MeshStandardNodeMaterial, Mesh, DirectionalLight, AmbientLight, Timer, SRGBColorSpace, PCFShadowMap,
    MirroredRepeatWrapping
 } from 'three/webgpu';
import { uv, rotateUV, texture, triplanarTexture, vec2, vec4, positionLocal, positionWorld, normalLocal, normalWorld, float, mix, materialColor, oscSine, time, blendDodge, blendBurn, blendColor, saturation, grayscale, vibrance, hue } from 'three/tsl';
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
const uvChecker = await textureLoader.loadAsync('./uvChecker.png');
uvChecker.colorSpace = SRGBColorSpace;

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
    const material = new MeshStandardNodeMaterial({
        // map: texture,
        color: 'crimson',
        transparent: true
    });

    uvChecker.wrapS = MirroredRepeatWrapping;
    uvChecker.wrapT = MirroredRepeatWrapping;
    uvChecker.repeat.set(3, 3);
    uvChecker.rotation = 1;
    // material.colorNode = texture(uvChecker, rotateUV(uv().mul(3), 1, vec2(0.5, 0.5)));

    const oscillation = oscSine(time.mul(0.2));
    // material.colorNode = mix(
    //     texture(uvChecker).rgb,
    //     materialColor,
    //     oscillation
    // );

    // material.colorNode = blendDodge(
    //     texture(uvChecker).rgb,
    //     materialColor
    // );

    // material.colorNode = blendBurn(
    //     texture(uvChecker).rgb,
    //     materialColor
    // );

    // material.colorNode = blendColor(
    //     vec4(texture(uvChecker).rgb, 0.7),
    //     vec4(materialColor, 0.5)
    // );

    // material.colorNode = saturation(texture(uvChecker).rgb, oscillation.mul(2));

    // material.colorNode = grayscale(texture(uvChecker).rgb);

    // material.colorNode = vibrance(texture(uvChecker).rgb, oscillation);

    material.colorNode = hue(texture(uvChecker).rgb, time);

    const fade = uv().sub(0.5).length().smoothstep(0.5, 0.2);
    material.opacityNode = fade;

    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = - Math.PI * 0.5;
    mesh.receiveShadow = true;
    scene.add(mesh);

    // tweaks
    const gui = renderer.inspector.createParameters('Floor');
    gui.addColor(material, 'color');
}

/**
 * dummy
 */
{
    const geometry = new TorusKnotGeometry(0.5, 0.24, 128, 32);
    // const geometry = new BoxGeometry();
    const material = new MeshStandardNodeMaterial();

    material.colorNode = triplanarTexture(
        texture(uvChecker),
        null,
        null,
        float(1),
        positionWorld,
        normalWorld
    );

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