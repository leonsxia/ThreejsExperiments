import { useRef, useEffect, useState } from 'react';
import { useRapier, RigidBody } from '@react-three/rapier';
import { useFrame } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { Vector3 } from 'three';
import useGame from './stores/useGame';

const down = new Vector3(0, - 1, 0);
const impulse = new Vector3();
const torque = new Vector3();
const v0 = new Vector3();
const v1 = new Vector3();

export default function Player({ radius = 0.3, maxJumpTriggerHeight = 0.15 }) {

    const body = useRef();
    const [subscribeKeys, getKeys] = useKeyboardControls();
    const { rapier, world } = useRapier();

    const [smoothedCameraPosition] = useState(new Vector3(10, 10, 10));
    const [smoothedCameraTarget] = useState(new Vector3());

    const start = useGame(state => state.start);
    const end = useGame(state => state.end);
    const restart = useGame(state => state.restart);
    const blocksCount = useGame(state => state.blocksCount);

    const jump = () => {

        const origin = body.current.translation();
        const ray = new rapier.Ray(origin, down,);
        const hit = world.castRay(ray, 10, false, null, null, null, body.current);

        // console.log(hit?.timeOfImpact);
        if (hit && hit.timeOfImpact - radius < maxJumpTriggerHeight) {

            body.current.applyImpulse(impulse.set(0, 0.5, 0));

        }

    };

    const reset = () => {

        console.log('reset');
        body.current.setTranslation(v0.set(0, 1, 0));
        body.current.setLinvel(v0.set(0, 0, 0));
        body.current.setAngvel(v0.set(0, 0, 0));

    };

    useEffect(() => {

        const unsubscribeJump = subscribeKeys(
            (state) => state.jump,  // state selector
            (value) => {

                // console.log(`Jump: ${value}`);
                if (value) jump();

            }
        );

        const unsubscribeAny = subscribeKeys(() => {
            
            start();

        });

        const unsubscribeReset = useGame.subscribe(
            state => state.phase,
            value => {

                console.log(`phase changed to ${value}`);
                if (value === 'ready') {

                    reset();

                }

            }
        );

        return () => {

            console.log('destroy');
            unsubscribeJump();
            unsubscribeAny();
            unsubscribeReset();

        };

    }, []);

    useFrame((state, delta) => {

        /**
         * controls
         */
        const { forward, backward, leftward, rightward } = getKeys();

        const impulseStrength = 0.6 * delta;
        const torqueStrength = 0.2 * delta;

        impulse.set(0, 0, 0);
        torque.set(0, 0, 0);

        if (forward) {

            impulse.z -= impulseStrength;
            torque.x -= torqueStrength;

        }

        if (backward) {

            impulse.z += impulseStrength;
            torque.x += torqueStrength;

        }

        if (leftward) {

            impulse.x -= impulseStrength;
            torque.z += torqueStrength;

        }

        if (rightward) {

            impulse.x += impulseStrength;
            torque.z -= torqueStrength;

        }

        body.current.applyImpulse(impulse);
        body.current.applyTorqueImpulse(torque);

        /**
         * camera
         */
        const { camera } = state;
        const bodyPosition = body.current.translation();

        v0.set(bodyPosition.x, bodyPosition.y + 0.65, bodyPosition.z + 2.25);
        v1.set(bodyPosition.x, bodyPosition.y + 0.25, bodyPosition.z);

        smoothedCameraPosition.lerp(v0, 5 * delta);
        smoothedCameraTarget.lerp(v1, 5 * delta);

        camera.position.copy(smoothedCameraPosition);
        camera.lookAt(smoothedCameraTarget);

        /**
         * phases
         */
        if (bodyPosition.z < - (blocksCount * 4 + 2)) {

            end();

        }

        if (bodyPosition.y < - 4) {

            reset();

        }

    });

    return <RigidBody
        ref={body}
        type="dynamic"
        colliders="ball"
        position={[0, 1, 0]}
        restitution={0.2}
        friction={1}
        linearDamping={0.5}
        angularDamping={0.5}
        canSleep={false}
    >
        <mesh castShadow>
            <icosahedronGeometry args={[radius, 1]} />
            <meshStandardMaterial color="mediumpurple" flatShading />
        </mesh>
    </RigidBody>;

};