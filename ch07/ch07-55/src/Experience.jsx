import { useRef, useEffect } from 'react';
import { useThree, useFrame, extend } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import CustomObject from './CustomObject';

extend({ OrbitControls });

export default function Experience() {

    const {camera, gl} = useThree();
    const groupRef = useRef();
    const cubeRef = useRef();
    const controlsRef = useRef();

    // gl.setClearColor('black');

    useFrame((state, delta) => {

        // const { camera, clock } = state;
        // const angle = .1 * clock.elapsedTime;
        // camera.position.x = Math.cos(angle) * 13;
        // camera.position.z = - Math.sin(angle) * 13;
        // camera.lookAt(0, 0, 0);

        groupRef.current.rotation.y += 1 * delta;
        cubeRef.current.rotation.y += 2 * delta;

        controlsRef.current.update(); // only required if controls.enableDamping = true, or if controls.autoRotate = true

    });

    useEffect(() => {
        console.log('first render');
        controlsRef.current.enableDamping = true;
        controlsRef.current.dampingFactor = 0.05;
    }, []);

    return <>
        <orbitControls ref={controlsRef} args={[camera, gl.domElement]} />
        <group ref={groupRef}>
            <mesh position-x={-2} >
                <sphereGeometry />
                <meshStandardMaterial color="orange" />
            </mesh>
            <mesh ref={cubeRef} position-x={2} scale={1.5} >
                <boxGeometry />
                <meshStandardMaterial color="mediumpurple" />
            </mesh>
        </group>
        <CustomObject />

        <mesh position-y={-1} rotation-x={- Math.PI * .5}>
            <planeGeometry args={[10, 10]} />
            <meshStandardMaterial color="greenyellow" />
        </mesh>

        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
    </>;

};