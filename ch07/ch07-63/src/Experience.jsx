import { useRef, useEffect } from 'react';
import { OrbitControls, SoftShadows } from '@react-three/drei';
import { EffectComposer, ToneMapping, Vignette, Glitch, Noise, Bloom, DepthOfField } from '@react-three/postprocessing';
import { ToneMappingMode, BlendFunction, GlitchMode } from 'postprocessing';
import { Perf } from 'r3f-perf';
import { useControls } from 'leva';
import Drunk from './Drunk';

export default function Experience() {

    const drunkRef = useRef();
    const drunkProps = useControls('Drunk Effect', {
        color: { value: '#ccff80' },
        frequency: { value: 2, min: 1, max: 20 },
        amplitude: { value: 0.1, min: 0, max: 1 },
        speed: { value: 1, min: 0, max: 10 }
    });

    useEffect(() => {

        // console.log(drunkRef.current);

    }, []);

    return <>

        <EffectComposer
            // multisampling={0}
        >
            {/* <Vignette offset={0.3} darkness={0.9} blendFunction={BlendFunction.NORMAL}/> */}
            {/* <Glitch delay={[0.5, 1]} duration={[0.1, 0.3]} strength={[0.2, 0.4]} mode={GlitchMode.CONSTANT_MILD} /> */}
            {/* <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} /> */}
            {/* <Bloom luminanceThreshold={0} mipmapBlur={true} intensity={0.5} /> */}
            {/* <DepthOfField focusDistance={5} focusRange={5} bokehScale={6} /> */}
            <Drunk
                ref={drunkRef}
                {...drunkProps}
                blendFunction={BlendFunction.DARKEN}
            />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>

        <Perf position="top-left" />

        <SoftShadows size={20} samples={100} focus={0} />

        <OrbitControls makeDefault />

        <directionalLight
            position={[1, 2, 3]}
            intensity={4.5}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={0.1}
            shadow-camera-far={50}
            shadow-camera-left={- 10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={- 10}
        />
        <ambientLight intensity={1.5} />

        <mesh position-x={- 2} castShadow>
            <sphereGeometry />
            <meshStandardMaterial color="orange" />
        </mesh>

        <mesh position-x={2} scale={1.5} castShadow>
            <boxGeometry />
            <meshStandardMaterial color="mediumpurple" />
            {/* <meshStandardMaterial color="orange" emissive="orange" emissiveIntensity={2} /> */}
            {/* <meshBasicMaterial color={[1.5, 1, 4]} /> */}
        </mesh>

        <mesh position-y={- 1} rotation-x={- Math.PI * 0.5} scale={10} receiveShadow>
            <planeGeometry />
            <meshStandardMaterial color="greenyellow" />
        </mesh>

    </>;

};