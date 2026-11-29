import { Mesh, PlaneGeometry, ShaderMaterial, Uniform } from 'three';
import gsap from 'gsap';
import Experience from '../../Experience';

export default class ScreenMask {

    constructor() {

        this.experience = new Experience();
        this.setMask();

    }

    setMask() {

        this.maskGeometry = new PlaneGeometry(2, 2, 1, 1);
        this.maskMaterial = new ShaderMaterial({
            transparent: true,
            uniforms: {
                uAlpha: new Uniform(1)
            },
            vertexShader: `
                void main()
                {
                    gl_Position = vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float uAlpha;

                void main()
                {
                    gl_FragColor = vec4(0.0, 0.0, 0.0, uAlpha);
                }
            `
        });

        this.mesh = new Mesh(this.maskGeometry, this.maskMaterial);

    }

    fadeIn(onUpdate, onComplete) {

        this.experience.currentWorld.scene.add(this.mesh);
        gsap.to(
            this.maskMaterial.uniforms.uAlpha,
            {
                duration: 0.5,
                value: 1,
                delay: 0,
                onUpdate: () => {

                    onUpdate?.();

                },
                onComplete: () => {

                    onComplete?.();

                }
            }
        );

    }

    fadeOut(onUpdate, onComplete) {

        gsap.to(
            this.maskMaterial.uniforms.uAlpha,
            {
                duration: 0.5,
                value: 0,
                delay: 0,
                onUpdate: () => {

                    onUpdate?.();

                },
                onComplete: () => {

                    this.mesh.removeFromParent();
                    onComplete?.();

                }
            }
        );

    }

};