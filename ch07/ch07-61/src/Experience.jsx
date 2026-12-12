import { useEffect, useRef } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { OrbitControls, useGLTF, useTexture, useKTX2, Center, Sparkles, shaderMaterial } from '@react-three/drei';
import { Perf } from 'r3f-perf';
import { SRGBColorSpace, Uniform, Color } from 'three';
import portalVertexShader from './shaders/portal/vertex.glsl';
import portalFragmentShader from './shaders/portal/fragment.glsl';

const portal = {
    colorEnd: '#005DBE',
    colorStart: '#060227'
};

const PortalMaterial = shaderMaterial(
    {
        uTime: 0,
        uColorStart: new Color(portal.colorStart),
        uColorEnd: new Color(portal.colorEnd),
        uGlowSpeed: 5,
        uGlowRadius: 1.4,
        uSpeed1: 0.1,
        uSpeed2: 0.2,
        uSharpness: 0.6
    },
    portalVertexShader,
    portalFragmentShader
);
extend({ PortalMaterial });

export default function Experience() {

    const { nodes } = useGLTF('./model/portal/portal_scene_merged.glb');
    console.log(nodes);

    const bakedTexture = useTexture('./model/portal/baked.jpg');
    bakedTexture.flipY = false;

    const compressedBakedTexture = useKTX2('./model/portal/baked.ktx2');
    compressedBakedTexture.colorSpace = SRGBColorSpace;

    const controlsRef = useRef();
    useEffect(() => {

        console.log('first render');
        controlsRef.current.target.set(0, 0, 0);

    }, []);

    const portalMaterialRef = useRef();
    useFrame((state, delta) => {

        // const elapsed = state.clock.elapsedTime;
        portalMaterialRef.current.uTime += delta;

    });

    return <>

        <Perf position="top-left" />

        <OrbitControls ref={controlsRef} makeDefault />

        <Center>
            <mesh geometry={nodes.PortalScene.geometry} position={nodes.PortalScene.position}>
                <meshBasicMaterial map={compressedBakedTexture} />
            </mesh>
            <mesh geometry={nodes.PoleLightLamp000.geometry} position={nodes.PoleLightLamp000.position}>
                <meshStandardMaterial emissive="#FFD413" emissiveIntensity={3} />
            </mesh>
            <mesh geometry={nodes.PoleLightLamp001.geometry} position={nodes.PoleLightLamp001.position} rotation={nodes.PoleLightLamp001.rotation}>
                <meshStandardMaterial emissive="#FFD413" emissiveIntensity={3} />
            </mesh>
            <mesh geometry={nodes.Entry.geometry} position={nodes.Entry.position}>
                {/* <shaderMaterial
                    ref={portalMaterialRef}
                    vertexShader={portalVertexShader}
                    fragmentShader={portalFragmentShader}
                    uniforms={{
                        uTime: new Uniform(0),
                        uColorStart: new Uniform(new Color(portal.colorStart)),
                        uColorEnd: new Uniform(new Color(portal.colorEnd)),
                        uGlowSpeed: new Uniform(5),
                        uGlowRadius: new Uniform(1.4),
                        uSpeed1: new Uniform(0.1),
                        uSpeed2: new Uniform(0.2),
                        uSharpness: new Uniform(0.6)
                    }}
                /> */}
                <portalMaterial ref={portalMaterialRef} />
            </mesh>
            <Sparkles
                size={10}
                scale={[15, 7.5, 15]}
                position-y={3.75}
                speed={0.2}
                count={50}
                color="#95be00"
            />
        </Center>

    </>;

};