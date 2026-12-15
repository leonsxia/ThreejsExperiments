import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Center, OrbitControls, SoftShadows, useGLTF } from '@react-three/drei';
import { Perf } from 'r3f-perf';
import { Physics, RigidBody, CuboidCollider, BallCollider, CylinderCollider, InstancedRigidBodies } from '@react-three/rapier';
import { Euler, Quaternion, Matrix4, Vector3 } from 'three';

const e1 = new Euler();
const q1 = new Quaternion();
const m1 = new Matrix4();

export default function Experience() {

    const hamburger = useGLTF('./model/hamburger.glb');
    const [hitSound] = useState(() => new Audio('./audio/hit.mp3'));
    const cube = useRef();
    const twister = useRef();
    // const cubes = useRef();
    const cubesCount = 100;
    const instances = useMemo(() => {

        const instances = [];

        for (let i = 0; i < cubesCount; i++) {

            const scale = Math.max(0.2, Math.random());
            instances.push({
                key: `instance_${i}`,
                position: [
                    (Math.random() - 0.5) * 8,
                    6 + i * 0.2,
                    (Math.random() - 0.5) * 8
                ],
                rotation: [Math.random(), Math.random(), Math.random()],
                scale: [scale, scale, scale]
            });

        }

        return instances;

    }, []);

    const jump = () => {

        const mass = cube.current.mass();
        cube.current.applyImpulse({ x: 0, y: 5 * mass, z: 0 });
        cube.current.applyTorqueImpulse({ x: Math.random() - 0.5, y: Math.random() - 0.5, z: Math.random() - 0.5 });

    };

    const collisionEnter = () => {

        // hitSound.currentTime = 0;
        // hitSound.volume = Math.random();
        // hitSound.play();
        console.log('collision enter');

    }

    useFrame((state) => {

        const time = state.clock.elapsedTime;
        const angle = time * 0.5;
        const x = Math.cos(angle) * 2;
        const z = Math.sin(angle) * 2;
        twister.current.setNextKinematicTranslation({ x, y: - 0.8, z });
        e1.set(0, time, 0);
        q1.setFromEuler(e1);
        twister.current.setNextKinematicRotation(q1);

    });

    // useEffect(() => {

    //     for (let i = 0; i < cubesCount; i++) {

    //         m1.compose(
    //             new Vector3(i * 2, 0, 0),
    //             new Quaternion(),
    //             new Vector3(1, 1, 1)
    //         );
    //         cubes.current.setMatrixAt(i, m1);

    //     }

    // }, []);

    return <>

        <Perf position="top-left" />

        <OrbitControls makeDefault />
        <SoftShadows size={20} samples={100} focus={0} />

        <directionalLight castShadow position={[1, 2, 3]} intensity={4.5} />
        <ambientLight intensity={1.5} />

        <Physics debug={false} gravity={[0, - 9.81, 0]}>

            <RigidBody type="fixed">
                <CuboidCollider args={[5, 2, 0.5]} position={[0, 1, 5.5]} />
                <CuboidCollider args={[5, 2, 0.5]} position={[0, 1, - 5.5]} />
                <CuboidCollider args={[0.5, 2, 5]} position={[5.5, 1, 0]} />
                <CuboidCollider args={[0.5, 2, 5]} position={[- 5.5, 1, 0]} />
            </RigidBody>

            <RigidBody type="dynamic" colliders="ball" position={[- 1.5, 2, 0]}>
                <mesh castShadow>
                    <sphereGeometry />
                    <meshStandardMaterial color="orange" />
                </mesh>
            </RigidBody>

            <RigidBody
                ref={cube}
                type="dynamic"
                colliders={false}
                position={[1.5, 2, 0]}
                gravityScale={1}
                restitution={0}
                friction={0.7}
                // onCollisionEnter={collisionEnter}
                // onCollisionExit={() => { console.log('exit') }}
                // onSleep={() => { console.log('sleep') }}
                // onWake={() => { console.log('wake') }}
            >
                <CuboidCollider args={[0.5, 0.5, 0.5]} mass={2} />
                <mesh castShadow onClick={jump}>
                    <boxGeometry />
                    <meshStandardMaterial color="mediumpurple" />
                </mesh>
            </RigidBody>

            {/* <RigidBody type="dynamic">
                <mesh castShadow position={[2, 2, 0]}>
                    <boxGeometry args={[3, 2, 1]} />
                    <meshStandardMaterial color="mediumpurple" />
                </mesh>
                <mesh castShadow position={[2, 2, 3]}>
                    <boxGeometry />
                    <meshStandardMaterial color="mediumpurple" />
                </mesh>
            </RigidBody> */}

            {/* <RigidBody colliders={false} position={[0, 1, - 0.25]} rotation={[Math.PI * 0.1, 0, 0]}> */}
                {/* <CuboidCollider args={[1.5, 1.5, 0.5]} />
                <CuboidCollider args={[1, 1, 1]} position={[0, 0, 1]} rotation={[- Math.PI * 0.35, 0, 0]} /> */}
                {/* <BallCollider args={[1.5]} />
                <mesh castShadow>
                    <torusGeometry args={[1, 0.5, 16, 32]} />
                    <meshStandardMaterial color="mediumpurple" />
                </mesh>
            </RigidBody> */}

            <RigidBody
                ref={twister}
                position={[0, - 0.8, 0]}
                friction={0}
                type="kinematicPosition"
            >
                <mesh castShadow scale={[0.4, 0.4, 3]}>
                    <boxGeometry />
                    <meshStandardMaterial color="red" />
                </mesh>
            </RigidBody>

            <RigidBody colliders={false} position={[0, 4, 0]}>
                <CylinderCollider args={[0.4, 0.75]} />
                <Center>
                    <primitive object={hamburger.scene} scale={15} />
                </Center>
            </RigidBody>

            <InstancedRigidBodies instances={instances}>
                <instancedMesh
                    // ref={cubes}
                    args={[null, null, cubesCount]}
                    castShadow
                    receiveShadow
                >
                    <boxGeometry />
                    <meshStandardMaterial color="tomato" />
                </instancedMesh>
            </InstancedRigidBodies>

            <RigidBody
                type="fixed"
                position-y={- 1.25}
                restitution={0}
                friction={0.7}
            >
                <mesh receiveShadow>
                    <boxGeometry args={[10, 0.5, 10]} />
                    <meshStandardMaterial color="greenyellow" />
                </mesh>
            </RigidBody>
        </Physics>

    </>;

};