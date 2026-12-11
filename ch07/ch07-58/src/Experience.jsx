import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useHelper, BakeShadows, SoftShadows, AccumulativeShadows, RandomizedLight, ContactShadows, Sky, Environment, Lightformer, Stage } from '@react-three/drei';
import { useRef, useEffect } from 'react';
import { Perf } from 'r3f-perf';
import { useControls } from 'leva';
import { DirectionalLightHelper } from 'three';

export default function Experience() {

    const cube = useRef();
    const directionalLight = useRef();
    useHelper(directionalLight, DirectionalLightHelper);

    const { color, opacity, blur } = useControls('Contact Shadows', {
        color: '#237c29',
        opacity: {
            value: 0.8,
            min: 0,
            max: 1,
            step: 0.01
        },
        blur: {
            value: 2,
            min: 0,
            max: 10,
            step: 0.1
        }
    });

    const { sunPosition } = useControls('Sky', {
        sunPosition: {
            value: [1, 2, 3]
        }
    });

    const { envMapIntensity } = useControls('Environment Map', {
        envMapIntensity: {
            value: 3.5,
            min: 0,
            max: 12,
            step: 0.01
        }
    });

    // const scene = useThree(state => state.scene);

    // useEffect(() => {

    //     scene.environmentIntensity = envMapIntensity;

    // }, [envMapIntensity]);

    useFrame((state, delta) => {

        // const time = state.clock.elapsedTime;
        // cube.current.position.x = 2 + Math.sin(time);
        cube.current.rotation.y += delta * 0.2;

    });

    return <>

        {/* <BakeShadows /> */}

        {/* <SoftShadows size={25} samples={100} focus={0} /> */}

        {/* <ContactShadows
            position={[0, - 0.99, 0]}
            scale={10}
            resolution={512}
            far={5}
            color={color}
            opacity={opacity}
            blur={blur}
            // frames={1}
        /> */}

        <Perf position="top-left" />

        <OrbitControls makeDefault />

        {/* <directionalLight
            ref={directionalLight}
            position={sunPosition}
            intensity={4.5}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={0.1}
            shadow-camera-far={50}
            shadow-camera-left={- 10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={- 10}
        /> */}
        {/* <AccumulativeShadows
            position={[0, - 0.99, 0]}
            scale={10}
            color="#316d39"
            opacity={0.8}
            frames={Infinity}
            temporal
            blend={100}
        >
            <RandomizedLight
                position={[1, 2, 3]}
                amount={8}
                radius={1}
                ambient={0.5}
                intensity={3}
                bias={0.001}
            ></RandomizedLight>
        </AccumulativeShadows> */}
        {/* <ambientLight intensity={1} /> */}

        <Stage
            shadows={{ type: 'contact', opacity: 0.2, blur: 3 }}
            environment="sunset"
            preset="portrait"
            intensity={envMapIntensity}
        >
            <mesh castShadow position-x={- 2}>
                <sphereGeometry />
                <meshStandardMaterial color="orange" />
            </mesh>

            <mesh ref={cube} castShadow position-x={2} scale={1.5}>
                <boxGeometry />
                <meshStandardMaterial color="mediumpurple" />
            </mesh>
        </Stage>

        {/* <mesh
            receiveShadow
            position-y={- 1}
            rotation-x={- Math.PI * 0.5}
            scale={10}
        >
            <planeGeometry />
            <meshStandardMaterial color="greenyellow" />
        </mesh> */}

        {/* <Sky sunPosition={sunPosition} /> */}
        {/* 
        <Environment
            // background
            // files={[
            //     './environmentMaps/2/px.jpg',
            //     './environmentMaps/2/nx.jpg',
            //     './environmentMaps/2/py.jpg',
            //     './environmentMaps/2/ny.jpg',
            //     './environmentMaps/2/pz.jpg',
            //     './environmentMaps/2/nz.jpg'
            // ]}
            // files="./environmentMaps/the_sky_is_on_fire_2k.hdr"
            preset="sunset"
        > */}
        {/* <color args={['#000000']} attach="background" />
            <mesh position-z={- 5} scale={10}>
                <planeGeometry />
                <meshBasicMaterial color={[10, 0, 0]} />
            </mesh>
            <Lightformer
                position-z={- 5}
                scale={10}
                color="red"
                intensity={10}
                form="ring"
            /> */}
        {/* </Environment> */}

    </>
}