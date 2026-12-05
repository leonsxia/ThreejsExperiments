import { MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, PointsMaterial, ShaderMaterial, Points, Uniform, AdditiveBlending, Color } from 'three';
import World from '../World';
import firefliesVertexShader from '../../../shaders/fireflies/vertex.glsl';
import firefliesFragmentShader from '../../../shaders/fireflies/fragment.glsl';
import portalVertexShader from '../../../shaders/portal/vertex.glsl';
import portalFragmentShader from '../../../shaders/portal/fragment.glsl';

export default class PortalScene extends World {

    constructor(specs) {

        super(specs);

    }

    init() {

        this.setParameters();
        this.setTexture();
        this.setMaterial();
        this.setModel();
        this.setFireflies();        

    }

    setDebugParameters() {

        this.debugGui.debugFolder = this.debug.ui.addFolder('Debug');
        this.debugGui.firefliesFolder = this.debug.ui.addFolder('Fireflies');
        this.debugGui.portalFolder = this.debug.ui.addFolder('Portal');

    }

    setParameters() {

        this.debugObject = {};
        Object.assign(this.debugObject, this.sceneConfig.renderer);

        this.fireflies = {
            count: 50,
            distance: 15,
            color: '#95be00'
        };

        this.portal = {
            colorEnd: '#005DBE',
            colorStart: '#060227'
        };

    }

    setTexture() {

        this.resources.items.portalTexture.colorSpace = SRGBColorSpace;
    }

    setMaterial() {

        this.resources.items.portalTexture.flipY = false;
        this.bakedMaterial = new MeshBasicMaterial({ map: this.resources.items.portalTexture });        
        this.poleLightMaterial = new MeshStandardMaterial({ emissive: '#FFD413', emissiveIntensity: 1 });

        this.setPortal();

    }

    setModel() {

        this.portalScene = this.resources.items.portalScene.scene;
        this.sceneMesh = this.portalScene.getObjectByName('PortalScene');
        this.poleLightMesh0 = this.portalScene.getObjectByName('PoleLightLamp000');
        this.poleLightMesh1 = this.portalScene.getObjectByName('PoleLightLamp001');
        this.entryMesh = this.portalScene.getObjectByName('Entry');

        this.sceneMesh.material = this.bakedMaterial;
        this.poleLightMesh0.material = this.poleLightMaterial;
        this.poleLightMesh1.material = this.poleLightMaterial;
        this.entryMesh.material = this.entryMaterial;

        this.scene.add(this.portalScene);

    }

    setFireflies() {

        // geometry
        this.fireflies.geometry = new BufferGeometry();
        const positionArray = [];
        const scaleArray = [];

        for (let i = 0; i < this.fireflies.count; i++) {

            // alway above the terrain
            const x = (Math.random() - 0.5) * this.fireflies.distance;
            const y = (Math.random()) * this.fireflies.distance * .5;
            const z = (Math.random() - 0.5) * this.fireflies.distance;
            positionArray.push(x, y, z);

            scaleArray[i] = Math.max(Math.random(), 0.3);

        }

        this.fireflies.geometry.setAttribute('position', new Float32BufferAttribute(positionArray, 3));
        this.fireflies.geometry.setAttribute('aScale', new Float32BufferAttribute(scaleArray, 1));

        // material
        this.fireflies.material = new ShaderMaterial({
            vertexShader: firefliesVertexShader,
            fragmentShader: firefliesFragmentShader,
            uniforms: {
                uTime: new Uniform(0),
                uSize: new Uniform(1),
                uResolution: new Uniform(this.sizes.resolution)
            },
            transparent: true,
            blending: AdditiveBlending,
            depthWrite: false
        });

        // points
        this.fireflies.points = new Points(this.fireflies.geometry, this.fireflies.material);

        this.scene.add(this.fireflies.points);

    }

    setPortal() {

        this.entryMaterial = new ShaderMaterial({
            vertexShader: portalVertexShader,
            fragmentShader: portalFragmentShader,
            uniforms: {
                uTime: new Uniform(0),
                uColorStart: new Uniform(new Color(this.portal.colorStart)),
                uColorEnd: new Uniform(new Color(this.portal.colorEnd)),
                uGlowSpeed: new Uniform(5),
                uGlowRadius: new Uniform(1.4),
                uSpeed1: new Uniform(0.1),
                uSpeed2: new Uniform(0.2),
                uSharpness: new Uniform(0.6)
            },
            side: DoubleSide,
            transparent: true
        });

    }

    setGui() {

        this.debugGui.debugFolder.addColor(this.debugObject, 'clearColor')
            .onChange(value => {
                this.renderer.instance.setClearColor(value);
            });

        // fireflies
        this.debugGui.firefliesFolder.add(this.fireflies.material.uniforms.uSize, 'value', 0, 1, .001).name('size');
        this.debugGui.firefliesFolder.addColor(this.fireflies, 'color').onChange(value => this.fireflies.material.uniforms.uColor.value.set(value));

        // portal
        this.debugGui.portalFolder.add(this.entryMaterial.uniforms.uSpeed1, 'value', 0, 1, .001).name('speed1');
        this.debugGui.portalFolder.add(this.entryMaterial.uniforms.uSpeed2, 'value', 0, 1, .001).name('speed2');
        this.debugGui.portalFolder.add(this.entryMaterial.uniforms.uSharpness, 'value', 0, 1, .001).name('sharpness');
        this.debugGui.portalFolder.add(this.entryMaterial.uniforms.uGlowSpeed, 'value', 0, 10, .001).name('glowSpeed');
        this.debugGui.portalFolder.add(this.entryMaterial.uniforms.uGlowRadius, 'value', 0, 3, .001).name('glowRadius');
        this.debugGui.portalFolder.addColor(this.portal, 'colorStart').onChange(value => this.entryMaterial.uniforms.uColorStart.value.set(value));
        this.debugGui.portalFolder.addColor(this.portal, 'colorEnd').onChange(value => this.entryMaterial.uniforms.uColorEnd.value.set(value));

    }

    tick(delta, elapsed) {

        this.fireflies.material.uniforms.uTime.value = elapsed;
        this.entryMaterial.uniforms.uTime.value = elapsed;

    }

};