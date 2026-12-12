import { OrbitControls, SoftShadows } from '@react-three/drei';
import { Perf } from 'r3f-perf';

export default function Experience() {

    return <>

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

        <mesh position-x={- 2} castShadow >
            <sphereGeometry />
            <meshStandardMaterial color="orange" />
        </mesh>

        <mesh position-x={2} scale={1.5} castShadow>
            <boxGeometry />
            <meshStandardMaterial color="mediumpurple" />
        </mesh>

        <mesh position-y={- 1} rotation-x={- Math.PI * 0.5} scale={10} receiveShadow>
            <planeGeometry />
            <meshStandardMaterial color="greenyellow" />
        </mesh>

    </>;

};