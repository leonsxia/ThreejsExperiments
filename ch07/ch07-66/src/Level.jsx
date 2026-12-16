import { BoxGeometry, MeshStandardMaterial, Euler, Quaternion, Vector3 } from 'three';
import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Center, useGLTF, Float, Text } from '@react-three/drei';
import { RigidBody, CylinderCollider, CuboidCollider } from '@react-three/rapier';

const v1 = new Vector3();
const e1 = new Euler();
const q1 = new Quaternion();

/**
 * geometry
 */
const boxGeometry = new BoxGeometry(1, 1, 1);

/**
 * materials
 */
const floor1Material = new MeshStandardMaterial({ color: 'limegreen' });
const floor2Material = new MeshStandardMaterial({ color: 'greenyellow' });
const obstacleMaterial = new MeshStandardMaterial({ color: 'orangered' });
const wallMaterial = new MeshStandardMaterial({ color: 'slategrey' });

/**
 * start block
 */
export function BlockStart({ position = [0, 0, 0] }) {

    return <group position={position}>
        <Float floatIntensity={0.25} rotationIntensity={0.25}>
            <Text
                font="./fonts/bebas-neue-v9-latin-regular.woff"
                scale={0.5}
                maxWidth={0.25}
                lineHeight={0.75}
                textAlign="right"
                position={[0.75, 0.65, 0]}
                rotation-y={- 0.25}
            >
                Marble Race
                <meshBasicMaterial toneMapped={false} />
            </Text>
        </Float>
        <mesh
            geometry={boxGeometry}
            material={floor1Material}
            position={[0, - 0.1, 0]}
            scale={[4, 0.2, 4]}
            receiveShadow
        />
    </group>;

}

/**
 * spinner trap block
 */
export function BlockSpinner({ position = [0, 0, 0] }) {

    const obstacle = useRef();
    const [speed] = useState(() => Math.max(0.2, Math.random() * 1.2) * (Math.random() < 0.5 ? - 1 : 1));

    useFrame((state) => {

        const time = state.clock.elapsedTime;
        q1.setFromEuler(e1.set(0, time * speed, 0));
        obstacle.current.setNextKinematicRotation(q1);

    });

    return <group position={position}>
        <mesh
            geometry={boxGeometry}
            material={floor2Material}
            position={[0, - 0.1, 0]}
            scale={[4, 0.2, 4]}
            receiveShadow
        />
        <RigidBody
            ref={obstacle}
            type="kinematicPosition"
            position={[0, 0.3, 0]}
            restitution={0.2}
            friction={0}
        >
            <mesh
                geometry={boxGeometry}
                material={obstacleMaterial}
                scale={[3.5, 0.3, 0.3]}
                castShadow
                receiveShadow
            />
        </RigidBody>
    </group>;

};

/**
 * limbo trap block
 */
export function BlockLimbo({ position = [0, 0, 0] }) {

    const obstacle = useRef();
    const [timeOffset] = useState(() => Math.random() * Math.PI * 2);

    useFrame((state) => {

        const time = state.clock.elapsedTime;
        const y = Math.sin(time + timeOffset) + 1.15;
        obstacle.current.setNextKinematicTranslation(v1.set(position[0], position[1] + y, position[2]));

    });

    return <group position={position}>
        <mesh
            geometry={boxGeometry}
            material={floor2Material}
            position={[0, - 0.1, 0]}
            scale={[4, 0.2, 4]}
            receiveShadow
        />
        <RigidBody
            ref={obstacle}
            type="kinematicPosition"
            position={[0, 0.3, 0]}
            restitution={0.2}
            friction={0}
        >
            <mesh
                geometry={boxGeometry}
                material={obstacleMaterial}
                scale={[3.5, 0.3, 0.3]}
                castShadow
                receiveShadow
            />
        </RigidBody>
    </group>;

}

/**
 * axe trap block
 */
export function BlockAxe({ position = [0, 0, 0] }) {

    const obstacle = useRef();
    const [timeOffset] = useState(() => Math.random() * Math.PI * 2);

    useFrame((state) => {

        const time = state.clock.elapsedTime;
        const x = Math.sin(time + timeOffset) * 1.25;
        obstacle.current.setNextKinematicTranslation(v1.set(position[0] + x, position[1] + 0.75, position[2]));

    });

    return <group position={position}>
        <mesh
            geometry={boxGeometry}
            material={floor2Material}
            position={[0, - 0.1, 0]}
            scale={[4, 0.2, 4]}
            receiveShadow
        />
        <RigidBody
            ref={obstacle}
            type="kinematicPosition"
            position={[0, 0.3, 0]}
            restitution={0.2}
            friction={0}
        >
            <mesh
                geometry={boxGeometry}
                material={obstacleMaterial}
                scale={[1.5, 1.5, 0.3]}
                castShadow
                receiveShadow
            />
        </RigidBody>
    </group>;

}

/**
 * end block
 */
export function BlockEnd({ position = [0, 0, 0] }) {

    const model = useGLTF('./model/hamburger.glb');
    const hamburger = useRef();

    model.scene.children.forEach(mesh => {

        mesh.castShadow = true;
        mesh.receiveShadow = true;

    });

    useFrame((state) => {

        const time = state.clock.elapsedTime;
        q1.setFromEuler(e1.set(0, time * 0.5, 0))
        hamburger.current.setNextKinematicRotation(q1);

    });

    return <group position={position}>
        <Text
            font="./fonts/bebas-neue-v9-latin-regular.woff"
            scale={1}
            position={[0, 2.25, 2]}
        >
            FINISH
            <meshBasicMaterial toneMapped={false} />
        </Text>
        <mesh
            geometry={boxGeometry}
            material={floor1Material}
            position={[0, 0, 0]}
            scale={[4, 0.2, 4]}
            receiveShadow
        />
        <RigidBody
            ref={hamburger}
            type="kinematicPosition"
            colliders={false}
            position={[0, 0.6, 0]}
            restitution={0.2}
            friction={0}
        >
            <CylinderCollider args={[0.45, 0.7]} />
            <Center>
                <primitive
                    object={model.scene}
                    scale={15}
                />
            </Center>
        </RigidBody>
    </group>;

}

/**
 * boundries
 */
function Bounds({ length = 1 }) {

    return <>

        <RigidBody type="fixed" restitution={0.2} friction={0}>
            <CuboidCollider
                args={[2, 0.1, (length - 1) * 2]}
                position={[0, - 0.1, - (length - 1) * 2 + 2]}
                restitution={0.2}
                friction={1}
            />
            <CuboidCollider
                args={[2, 0.1, 2]}
                position={[0, 0, - (length - 1) * 4]}
                restitution={0.2}
                friction={1}
            />
            <CuboidCollider
                args={[2, 0.75, 0.15]}
                position={[0, 0.75, 2.15]}
                restitution={0.2}
                friction={1}
            />
            <mesh
                position={[2.15, 0.75, - length * 2 + 2]}
                geometry={boxGeometry}
                material={wallMaterial}
                scale={[0.3, 1.5, length * 4]}
                castShadow
            />
            <mesh
                position={[- 2.15, 0.75, - length * 2 + 2]}
                geometry={boxGeometry}
                material={wallMaterial}
                scale={[0.3, 1.5, length * 4]}
                receiveShadow
            />
            <mesh
                position={[0, 0.75, - length * 4 + 1.85]}
                geometry={boxGeometry}
                material={wallMaterial}
                scale={[4, 1.5, 0.3]}
                castShadow
                receiveShadow
            />
        </RigidBody>

    </>;

}

export function Level({ count = 5, types = [BlockSpinner, BlockAxe, BlockLimbo], seed = 0 }) {

    const blocks = useMemo(() => {

        const blocks = [];
        for (let i = 0; i < count; i++) {

            const type = types[Math.floor(Math.random() * types.length)];
            blocks.push(type);

        }

        return blocks;

    }, [count, types, seed]);

    return <>

        <BlockStart position={[0, 0, 0]} />

        {blocks.map((Block, index) => <Block key={index} position={[0, 0, - (index + 1) * 4]} />)}

        <BlockEnd position={[0, 0, - (count + 1) * 4]} />

        <Bounds length={count + 2} />

    </>;

};