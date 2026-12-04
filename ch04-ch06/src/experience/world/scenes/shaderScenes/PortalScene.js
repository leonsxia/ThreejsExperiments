import { MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace, DoubleSide } from 'three';
import World from '../World';

export default class PortalScene extends World {

    constructor(specs) {

        super(specs);

    }

    init() {

        this.setTexture();
        this.setMaterial();
        this.setModel();

    }

    setTexture() {

        this.resources.items.portalTexture.colorSpace = SRGBColorSpace;
    }

    setMaterial() {

        this.resources.items.portalTexture.flipY = false;
        this.bakedMaterial = new MeshBasicMaterial({ map: this.resources.items.portalTexture });
        this.entryMaterial = new MeshStandardMaterial({ emissive: '#005DBE', emissiveIntensity: 5.5, side: DoubleSide });
        this.poleLightMaterial = new MeshStandardMaterial({ emissive: '#FFD413', emissiveIntensity: 1 });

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

};