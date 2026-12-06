import { Mesh, BoxGeometry, MeshStandardMaterial, ShaderMaterial, Vector2, Uniform, Color, AdditiveBlending, SRGBColorSpace, AmbientLight, PointLight, SpotLight, PointLightHelper, SpotLightHelper, Texture } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import CustomShaderMaterial from 'three-custom-shader-material/vanilla';
import World from '../World';
import vertexShader from '../../../shaders/glitchNoise/vertex.glsl';
import fragmentShader from '../../../shaders/glitchNoise/fragment.glsl';

export default class GlitchNoiseScreen extends World {

    constructor(specs) {

        super(specs);

    }

    init() {

        this.setTextures();
        this.setParameters();
        this.setLights();
        this.setMaterial();
        this.setModel();
        this.setMesh();        

    }

    setDebugParameters() {

        this.debugGui.debugFolder = this.debug.ui.addFolder('Debug');
        this.debugGui.shaderFolder = this.debug.ui.addFolder('Shader');
        this.debugGui.lightFolder = this.debug.ui.addFolder('Light');
        this.debugGui.screenFolder = this.debug.ui.addFolder('Screen');

    }

    setTextures() {

        this.resources.items.grey1.colorSpace = SRGBColorSpace;
        this.resources.items.grey2.colorSpace = SRGBColorSpace;
        this.resources.items.grey3.colorSpace = SRGBColorSpace;
        this.resources.items.grey4.colorSpace = SRGBColorSpace;
        this.resources.items.leon.colorSpace = SRGBColorSpace;

    }

    setParameters() {

        this.debugObject = {};
        Object.assign(this.debugObject, this.sceneConfig.renderer);

        this.shaderObject = {
            color: '#5a787c',
            maps: {
                'grey1': this.resources.items.portalTexture,
                'grey2': this.resources.items.grey2,
                'grey3': this.resources.items.grey3,
                'grey4': this.resources.items.grey4,
                'leon': this.resources.items.leon
            }
        };

    }

    setLights() {

        this.ambientLight = new AmbientLight('#ffffff', 2);
        this.scene.add(this.ambientLight);

        this.pointLight = new PointLight('#ffffff', 100);
        this.pointLight.position.set(0, 3, 0);
        this.pointLight.castShadow = true;
        this.pointLight.shadow.normalBias = 0.001;
        this.pointLight.scale.set(.1, .1, .1);
        this.pointLight.shadow.mapSize.set(1024, 1024);
        this.pointLightHelper = new PointLightHelper(this.pointLight);

        this.scene.add(this.pointLight, this.pointLightHelper);

    }

    setMaterial() {

        this.material = new CustomShaderMaterial({
            // CSM
            baseMaterial: MeshStandardMaterial,
            vertexShader,
            fragmentShader,
            uniforms: {
                uTime: new Uniform(0),
                uScale: new Uniform(new Vector2(1, 1)),
                uStripesGlitchStrengthMod1: new Uniform(3.45),
                uStripesGlitchStrengthMod2: new Uniform(8.76),
                uStripesGlitchFalloff: new Uniform(1),
                uStripesStrength: new Uniform(1),
                // uColor: new Uniform(new Color(this.shaderObject.color)),
                uStripesFlowSpeedY: new Uniform(0.538),
                uStripesFrequency: new Uniform(0.5),
                uStripesSegments: new Uniform(4),
                uStripesSharpness: new Uniform(2),
                uNoiseScale: new Uniform(370),
                uNoiseGlitchFrequency: new Uniform(100),
                uNoiseStrength: new Uniform(1),
                uThreshold: new Uniform(0.5)
            },
            // MeshStandardMaterial
            transparent: true,
            // depthWrite: false,
            // side: DoubleSide,
            blending: AdditiveBlending,
            color: new Color(this.shaderObject.color),
            map: this.resources.items.grey1,
            emissive: new Color(this.shaderObject.color),
            emissiveIntensity: 2.72
        });

    }

    setMesh() {

        this.screen = new Mesh(
            new RoundedBoxGeometry(0.364, 0.28, 0.05, 3, 0.01),
            this.material
        );
        this.screen.position.set(- 0.066, 0.258, 0.168);
        this.material.uniforms.uScale.value.set(this.screen.geometry.parameters.width, this.screen.geometry.parameters.height);

        this.television.add(this.screen);

    }

    setModel() {

        this.television = this.resources.items.televisionVintage.scene;
        this.television.traverse(object => {

            if (object.isMesh) {

                object.castShadow = true;
                object.receiveShadow = true;

            }

        });

        this.scene.add(this.television);

    }

    setGui() {

        this.debugGui.debugFolder.addColor(this.debugObject, 'clearColor')
            .onChange(value => {
                this.renderer.instance.setClearColor(value);
            });

        // shader
        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesGlitchStrengthMod1, 'value', 0, 10, .01)
            .name('stripesGlitchStrengthMod1');

        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesGlitchStrengthMod2, 'value', 0, 10, .01)
            .name('stripesGlitchStrengthMod2');

        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesGlitchFalloff, 'value', 0, 1, .01)
            .name('stripesGlitchFalloff');

        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesStrength, 'value', 0, 1, .01)
            .name('stripesStrength');
        this.debugGui.shaderFolder.addColor(this.shaderObject, 'color')
            .onChange(value => {
                this.material.color.set(value);
                this.material.emissive.set(value);
            });

        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesFlowSpeedY, 'value', 0, 1, .001)
            .name('stripesFlowSpeedY');

        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesFrequency, 'value', 0, 10, .01)
            .name('stripesFrequency');

        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesSegments, 'value', 1, 25, 1)
            .name('stripesSegments');

        this.debugGui.shaderFolder.add(this.material.uniforms.uStripesSharpness, 'value', 1, 5, .01)
            .name('stripesSharpness');

        this.debugGui.shaderFolder.add(this.material.uniforms.uNoiseScale, 'value', 1, 500, 1)
            .name('noiseScale');

        this.debugGui.shaderFolder.add(this.material.uniforms.uNoiseGlitchFrequency, 'value', 1, 500, 1)
            .name('noiseGlitchFrequency');

        this.debugGui.shaderFolder.add(this.material.uniforms.uNoiseStrength, 'value', 0, 1, .01)
            .name('noiseStrength');

        this.debugGui.shaderFolder.add(this.material.uniforms.uThreshold, 'value', 0, 1, .01)
            .name('threshold');

        this.debugGui.shaderFolder.add(this.material, 'emissiveIntensity', 0, 20, .01)
            .name('emmissiveIntensity');

        // screen
        this.debugGui.screenFolder.add(this.screen.position, 'x', -1, 1, .001)
            .name('positionX');
        this.debugGui.screenFolder.add(this.screen.position, 'y', -1, 1, .001)
            .name('positionY');
        this.debugGui.screenFolder.add(this.screen.position, 'z', -1, 1, .001)
            .name('positionZ');

        this.debugGui.screenFolder.add(this.screen.scale, 'x', 0, 1, .001)
            .name('scaleX')
            .onChange(value => this.material.uniforms.uScale.value.x = value * this.screen.geometry.parameters.width);
        this.debugGui.screenFolder.add(this.screen.scale, 'y', 0, 1, .001)
            .name('scaleY')
            .onChange(value => this.material.uniforms.uScale.value.y = value * this.screen.geometry.parameters.height);
        this.debugGui.screenFolder.add(this.screen.scale, 'z', 0, 1, .001)
            .name('scaleZ')
            .onChange(value => this.material.uniforms.uScale.value.z = value * this.screen.geometry.parameters.depth);

        this.debugGui.screenFolder.add({ value: 'grey1' }, 'value')
            .options(this.shaderObject.maps)
            .name('Screen Map')
            .onChange(value => this.material.map = value);

        // light
        this.debugGui.lightFolder.add(this.ambientLight, 'intensity', 0, 1, .01).name('Ambient Intensity');
        this.debugGui.lightFolder.add(this.pointLight.shadow, 'normalBias', -1, 1, .0001).name('Point Light Normal Bias');

    }

    tick(delta, elapsed) {

        this.material.uniforms.uTime.value = elapsed;

    }

};