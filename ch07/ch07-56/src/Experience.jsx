import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text, Html, OrbitControls, TransformControls, PivotControls, MeshReflectorMaterial } from '@react-three/drei';
import { MeshNormalMaterial } from 'three';

export default function Experience() {

    const groupRef = useRef();
    const cubeRef = useRef();
    const sphereRef = useRef();

    // gl.setClearColor('black');

    useFrame((state, delta) => {

        // groupRef.current.rotation.y += 1 * delta;
        // cubeRef.current.rotation.y += 2 * delta;

    });

    return <>
        <OrbitControls enableDamping makeDefault />
        <group ref={groupRef}>
            <PivotControls
                anchor={[0, 0, 0]}
                depthTest={false}
                // lineWidth={4}
                axisColors={['#9381ff', '#ff4d6d', '#7ae582']}
                // scale={100}
                // fixed={true}
            >
                <mesh ref={sphereRef} position-x={-2} >
                    <sphereGeometry />
                    <meshStandardMaterial color="orange" />
                    <Html
                        position={[1, 1, 0]}
                        wrapperClass="label"
                        center
                        distanceFactor={8}
                        occlude={[sphereRef, cubeRef]}
                    >This is a sphere</Html>
                </mesh>
            </PivotControls>
            <mesh ref={cubeRef} position-x={2} scale={1.5} >
                <boxGeometry />
                <meshStandardMaterial color="mediumpurple" />
            </mesh>

            <TransformControls object={cubeRef} mode="rotate" />
        </group>

        <mesh position-y={-1} rotation-x={- Math.PI * .5}>
            <planeGeometry args={[10, 10]} />
            {/* <meshStandardMaterial color="greenyellow" /> */}
            <MeshReflectorMaterial
                resolution={512}
                blur={[1000, 1000]}
                mixBlur={1}
                mirror={0.5}
                color="greenyellow"
            />
        </mesh>

        <ambientLight intensity={1} />
        <directionalLight position={[5, 5, 5]} intensity={1} />

        <Float
            speed={5}
            floatIntensity={2}
        >
            <Text
                font="./font/bangers-v20-latin-regular.woff"
                fontSize={1}
                color="salmon"
                position-y={2}
                maxWidth={2}
                textAlign="center"
            >
                I LOVE R3F
            </Text>
        </Float>
    </>;

};