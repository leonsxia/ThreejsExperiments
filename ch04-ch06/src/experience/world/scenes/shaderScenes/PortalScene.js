import { MeshBasicMaterial } from 'three';
import World from '../World';

export default class PortalScene extends World {

    constructor(specs) {

        super(specs);

    }

    init() {}

    setMaterial() {

        this.bakedMaterial = new MeshBasicMaterial({ color: '#ffffff' });
        this.poleLightMaterial = new 

    }

    setModel() {

        this.portal = this.resources.items.portal.scene;
        this.portal.

    }
};