import {
    TextureLoader, PerspectiveCamera, Scene, WebGPURenderer, Mesh, MeshStandardNodeMaterial, PlaneGeometry, DirectionalLight, AmbientLight, Timer, PCFShadowMap, SRGBColorSpace, FrontSide, Vector3, MathUtils,
    NoToneMapping, LinearToneMapping, ReinhardToneMapping, CineonToneMapping, ACESFilmicToneMapping, AgXToneMapping, NeutralToneMapping,
    RenderPipeline
 } from 'three/webgpu';
import {
    uv, pass, vec2, vec3, vec4, convertToTexture, mrt, output,
    normalWorld, renderOutput, color, texture,
    time, uniform
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { chromaticAberration } from 'three/addons/tsl/display/ChromaticAberrationNode.js';
import { pixelationPass } from 'three/addons/tsl/display/PixelationPassNode.js';
import { sobel } from 'three/addons/tsl/display/SobelOperatorNode.js';
import { fxaa } from 'three/addons/tsl/display/FXAANode.js';
import { shatter } from './ShatterNode';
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
    antialias: false
});
renderer.inspector = new Inspector();
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor('#111111');

// tone mapping
const toneMappings = {
    None: NoToneMapping,
    Linear: LinearToneMapping,
    Reinhard: ReinhardToneMapping,
    Cineon: CineonToneMapping,
    ACESFilmic: ACESFilmicToneMapping,
    AgX: AgXToneMapping,
    Neutral: NeutralToneMapping
};

const toneMapping = { value: 'Cineon' };

renderer.toneMapping = toneMappings[toneMapping.value];
renderer.toneMappingExposure = 1.5;

// debug
const rendererGui = renderer.inspector.createParameters('Renderer');
rendererGui.add(toneMapping, 'value', Object.keys(toneMappings))
    .name('toneMapping')
    .onChange(value => {
        renderer.toneMapping = toneMappings[value];
    });
rendererGui.add(renderer, 'toneMappingExposure', 0, 10, .01);

/**
 * post-processing
 */
const renderPipeline = new RenderPipeline(renderer);
// disable gamma correction and tone mapping first
renderPipeline.outputColorTransform = false;

const postObjects = {
    bloom: { enable: true },
    chromaticAberration: { enable: false },
    pixelation: { enable: false },
    sobel: {
        enable: false,
        blend: 'add',
        blendMode: {
            add: 'add',
            normal: 'normal'
        }
    },
    fxaa: { enable: true },
    drunk: {
        enable: false,
        waveUv: vec2(
            uv().x,
            uv().y.add(
                uv().x.add(time.mul(0.2)).mul(7).sin().mul(0.1)
            )
        )
    },
    shatter: {
        enable: false,
        subdivision: uniform(3),
        seed: uniform(18, 'int'),
        progress: uniform(0.5),
        thickness: uniform(0.02),
        color: uniform(color('#ff824d')),
        colorStrength: uniform(3),
        offsetStrength: uniform(0.05)
    }
};

// scene pass
const scenePass = pass(scene, camera);
scenePass.setMRT(mrt({
    output,
    normal: normalWorld
}));
const scenePassColor = scenePass.getTextureNode('output');
const scenePassNormal = scenePass.getTextureNode('normal');

// bloom pass
const bloomPass = bloom(scenePassColor);
bloomPass.threshold.value = 0.25;
bloomPass.strength.value = 1;

// chromatic aberration pass
const chromaticAberrationPass = chromaticAberration(scenePassColor, 2, vec2(0.5), 1);

// pixelation pass
const pixelationPassOutput = pixelationPass(scene, camera, 20, 2, 1);

// sobel pass
const sobelPass = sobel(scenePassNormal);

// shatter pass
const shatterPass = shatter(
    scenePassColor,
    postObjects.shatter.subdivision,
    postObjects.shatter.seed,
    postObjects.shatter.progress,
    postObjects.shatter.thickness,
    postObjects.shatter.color,
    postObjects.shatter.colorStrength,
    postObjects.shatter.offsetStrength
);

// fxaa
const fxaaPass = fxaa(scenePassColor);

let cachedTexture;
const clearVRAM = () => {

    chromaticAberrationPass.textureNode.dispose();

    if (cachedTexture)
        cachedTexture.dispose();

    shatterPass.textureNode.dispose();

    bloomPass.inputNode.dispose();

    fxaaPass.textureNode.dispose();

};
const resetPasses = () => {

    let outputNode = scenePassColor;
    clearVRAM();   

    if (postObjects.chromaticAberration.enable) {

        
        chromaticAberrationPass.textureNode = convertToTexture(outputNode);
        outputNode = chromaticAberrationPass;

    }    

    // drunk    
    if (postObjects.drunk.enable) {        

        cachedTexture = convertToTexture(outputNode);
        outputNode = texture(cachedTexture, postObjects.drunk.waveUv).mul(color('aquamarine'));;

    }

    // shatter
    if (postObjects.shatter.enable) {

        shatterPass.textureNode = convertToTexture(outputNode);
        outputNode = shatterPass;

    }

    if (postObjects.bloom.enable) {

        bloomPass.inputNode = outputNode;
        outputNode = outputNode.add(bloomPass);

    }

    if (postObjects.pixelation.enable) {

        outputNode = outputNode.add(pixelationPassOutput);

    }

    if (postObjects.sobel.enable) {

        const remap = sobelPass.remapClamp(0.2, 1, 0, 1);

        if (postObjects.sobel.blend === 'add')
            outputNode = outputNode.add(remap);
        else
            outputNode = remap;

    }

    // color transform pass, put gamma correction and tone mapping back
    outputNode = renderOutput(outputNode);

    // make sure fxaa applies on the final render output    
    if (postObjects.fxaa.enable) {
        
        fxaaPass.textureNode = convertToTexture(outputNode);
        outputNode = fxaaPass;

    }

    renderPipeline.outputNode = outputNode;
    renderPipeline.needsUpdate = true;

};

resetPasses();

// debug
const postProcessingGui = renderer.inspector.createParameters('Post-processing');
const bloomGui = postProcessingGui.addFolder('Bloom');
bloomGui.add(postObjects.bloom, 'enable').onChange(resetPasses);
bloomGui.add(bloomPass.threshold, 'value', 0, 2, .01).name('threshold');
bloomGui.add(bloomPass.strength, 'value', 0, 2, .01).name('strength');

postProcessingGui.add(postObjects.chromaticAberration, 'enable').name('chromaticAberration').onChange(resetPasses);
postProcessingGui.add(postObjects.pixelation, 'enable').name('pixelation').onChange(resetPasses);

const sobelGui = postProcessingGui.addFolder('Sobel');
sobelGui.add(postObjects.sobel, 'blend', postObjects.sobel.blendMode).onChange(resetPasses);
sobelGui.add(postObjects.sobel, 'enable').onChange(resetPasses);

postProcessingGui.add(postObjects.fxaa, 'enable').name('fxaa').onChange(resetPasses);
postProcessingGui.add(postObjects.drunk, 'enable').name('drunk').onChange(resetPasses);

const shatterGui = postProcessingGui.addFolder('Shatter');
shatterGui.add(postObjects.shatter.subdivision, 'value', 1, 10, 1).name('subdivision');
shatterGui.add(postObjects.shatter.seed, 'value', 0, 100, 1).name('seed');
shatterGui.add(postObjects.shatter.progress, 'value', 0, 1, .001).name('progress');
shatterGui.add(postObjects.shatter.thickness, 'value', 0, 0.05, .0001).name('thickness');
shatterGui.addColor(postObjects.shatter.color, 'value').name('color');
shatterGui.add(postObjects.shatter.colorStrength, 'value', 1, 10, .01).name('colorStrength');
shatterGui.add(postObjects.shatter.offsetStrength, 'value', 0, 0.2, .0001).name('offsetStrength');
shatterGui.add(postObjects.shatter, 'enable').name('shatter').onChange(resetPasses);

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
    mesh.material.mrtNode = mrt({
        output,
        normal: vec4(1)
    });
    // test anti-aliasing
    // mesh.material.colorNode = vec3(uv().x.mul(10).fract().step(0.5));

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
sky.material.mrtNode = mrt({
    output,
    normal: vec4(1)
});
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

    model.scene.rotation.y += delta * 0.1;

    controls.update();

    // renderer.render(scene, camera);
    renderPipeline.render();

};

renderer.setAnimationLoop(tick);

console.log(renderer.backend);