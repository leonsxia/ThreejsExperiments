import FoxScene from './scenes/FoxScene';
import ShaderTestScene from './scenes/shaderScenes/ShaderTestScene';
import ShaderPatternScene from './scenes/shaderScenes/ShaderPatternScene';
import RagingSea from './scenes/shaderScenes/RagingSea';
import GalaxyScene from './scenes/shaderScenes/GalaxyScene';
import CustomizedMaterialScene from './scenes/shaderScenes/CustomizedMaterialScene';
import CoffeeSmokeScene from './scenes/shaderScenes/CoffeeSmokeScene';
import HologramScene from './scenes/shaderScenes/HologramScene';
import FireworksScene from './scenes/shaderScenes/FireworksScene';
import LightsShadingScene from './scenes/shaderScenes/LightsShadingScene';
import DemonicSea from './scenes/shaderScenes/DemonicSea';
import HalftoneScene from './scenes/shaderScenes/HalftoneScene';
import EarthScene from './scenes/shaderScenes/EarthScene';
import ParticlesCursorAnimationScene from './scenes/shaderScenes/ParticlesCursorAnimationScene';
import ParticlesMorphingScene from './scenes/shaderScenes/ParticlesMorphingScene';
import GpgpuFlowFieldParticlesScene from './scenes/shaderScenes/GpgpuFlowFieldParticlesScene';
import MutatedSkinScene from './scenes/shaderScenes/MutatedSkinScene';
import SlicedModelScene from './scenes/shaderScenes/SlicedModelScene';
import ProceduralTerrainScene from './scenes/shaderScenes/ProceduralTerrainScene';
import PostEffectScene from './scenes/PostEffectScene';
import PerformanceTestScene from './scenes/PerformanceTestScene';
import HtmlMixingWebglScene from './scenes/HtmlMixingWebglScene';
import GlitchNoiseScreen from './scenes/shaderScenes/GlitchNoiseScreen';
import PortalScene from './scenes/shaderScenes/PortalScene';

import config from '../config';
import Experience from '../Experience';
import gsap from 'gsap';

const initialWorld = 'PortalScene';
const sceneLabels = [];

for (const scene in config) {

    sceneLabels.push(scene);

}

export { initialWorld, sceneLabels };

export default class WorldBuilder {

    constructor() {

        this.experience = new Experience();
        this.resources = this.experience.resources;
        this.screenMask = this.experience.screenMask;
        this.loadingBar = document.querySelector('.loading-bar');

    }

    build() {

        const worldScenes = {

            FoxScene: new FoxScene(config.FoxScene),
            ShaderTestScene: new ShaderTestScene(config.ShaderTestScene),
            ShaderPatternScene: new ShaderPatternScene(config.ShaderPatternScene),
            RagingSea: new RagingSea(config.RagingSea),
            GalaxyScene: new GalaxyScene(config.GalaxyScene),
            CustomizedMaterialScene: new CustomizedMaterialScene(config.CustomizedMaterialScene),
            CoffeeSmokeScene: new CoffeeSmokeScene(config.CoffeeSmokeScene),
            HologramScene: new HologramScene(config.HologramScene),
            FireworksScene: new FireworksScene(config.FireworksScene),
            LightsShadingScene: new LightsShadingScene(config.LightsShadingScene),
            DemonicSea: new DemonicSea(config.DemonicSea),
            HalftoneScene: new HalftoneScene(config.HalftoneScene),
            EarthScene: new EarthScene(config.EarthScene),
            ParticlesCursorAnimationScene: new ParticlesCursorAnimationScene(config.ParticlesCursorAnimationScene),
            ParticlesMorphingScene: new ParticlesMorphingScene(config.ParticlesMorphingScene),
            GpgpuFlowFieldParticlesScene: new GpgpuFlowFieldParticlesScene(config.GpgpuFlowFieldParticlesScene),
            MutatedSkinScene: new MutatedSkinScene(config.MutatedSkinScene),
            SlicedModelScene: new SlicedModelScene(config.SlicedModelScene),
            ProceduralTerrainScene: new ProceduralTerrainScene(config.ProceduralTerrainScene),
            PostEffectScene: new PostEffectScene(config.PostEffectScene),
            PerformanceTestScene: new PerformanceTestScene(config.PerformanceTestScene),
            HtmlMixingWebglScene: new HtmlMixingWebglScene(config.HtmlMixingWebglScene),
            GlitchNoiseScreen: new GlitchNoiseScreen(config.GlitchNoiseScreen),
            PortalScene: new PortalScene(config.PortalScene)

        };

        this.experience.currentWorld = worldScenes[initialWorld];
        this.experience.renderer.changeWorld(this.experience.currentWorld);
        this.experience.currentWorld.scene.add(this.screenMask.mesh);
        
        this.resources.on('progress', event => {

            const { loaded, total } = event;
            const progressRatio = loaded / total;
            // console.log(progressRatio);
            this.loadingBar.style.transform = `scaleX(${progressRatio})`;

        });

        return worldScenes;

    }

    revealScene(onUpdate, onComplete) {

        // Update loadingBarElement
        this.loadingBar.classList.add('ended');
        this.loadingBar.style.transform = '';

        this.screenMask.fadeOut(onUpdate, onComplete);

    }

};