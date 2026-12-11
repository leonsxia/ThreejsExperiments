import { OrbitControls } from '@react-three/drei';
import { Perf } from 'r3f-perf';
import { Suspense } from 'react';
import Model from './Model';
import Hamburger from './Hamburger';
import Fox from './Fox';
import Placeholder from './Placeholder';

export default function Experience() {

    return <>

        <Perf position="top-left" />

        <OrbitControls makeDefault />

        <directionalLight castShadow position={[1, 2, 3]} intensity={4.5} shadow-normalBias={0.04} />
        <ambientLight intensity={1.5} />
        
        <Suspense fallback={<Placeholder position-y={0} scale={[1.5, 2, 1.5]} />}>
            <Hamburger scale={5} position={[0, 0, 1.5]} />
            <Fox scale={0.02} position={[0, 0, 0]} />
        </Suspense>

        <mesh receiveShadow rotation-x={- Math.PI * 0.5} position-y={0} scale={10}>
            <planeGeometry />
            <meshStandardMaterial color="greenyellow" />
        </mesh>

    </>;

};