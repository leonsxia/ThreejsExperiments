import { useRef, useEffect, Suspense } from 'react';
import { OrbitControls, PresentationControls, useGLTF, Environment, Float, ContactShadows, Html, Text, useHelper } from '@react-three/drei';
import { useControls } from 'leva';
import { RectAreaLightHelper } from 'three/addons/helpers/RectAreaLightHelper.js';

const MODEL_POSITION_Y = - 1.2;
const path = './model/macbook_model.gltf';

export default function Experience() {

    const model = useGLTF(path);
    const rectAreaLightRef = useRef();
    const rectAreaLightHelper = useHelper(rectAreaLightRef, RectAreaLightHelper);

    const { position, rotation, width, height, color, intensity, visible } = useControls('RectAreaLight', {
        width: { value: 2.97, min: 0, max: 10, step: .01 },
        height: { value: 2.02, min: 0, max: 10, step: .01 },
        position: { value: [0, 0.37, - 1.4], min: -10, max: 10, step: .01 },
        rotation: {value: [- 0.26, Math.PI, 0], min: - Math.PI, max: Math.PI, step: .01 },
        color: { value: '#9ce1ff' },
        intensity: { value: 32.4, min: 0, max: 100, step: .01 },
        visible: { value: false }
    });

    useEffect(() => {

        rectAreaLightHelper.current.visible = visible;

    }, [visible]);

    return <>

        <Suspense fallback={null}>
            <Environment preset="city" />
        </Suspense>
        <ContactShadows
            position-y={MODEL_POSITION_Y}
            opacity={0.4}
            scale={6}
            blur={2.4}
        />

        <PresentationControls
            global
            rotation={[0.13, 0.1, 0]}
            polar={[- 0.4, 0.2]}
            azimuth={[- 1, 0.75]}
            damping={0.1}
            snap
        >
            <Float rotationIntensity={0.4} position-x={1}>
                <rectAreaLight
                    ref={rectAreaLightRef}
                    width={width}
                    height={height}
                    intensity={intensity}
                    color={color}
                    position={position}
                    rotation={rotation}
                />
                <primitive
                    object={model.scene}
                    position-y={MODEL_POSITION_Y}
                >
                    <Html
                        transform
                        wrapperClass="html-screen"
                        distanceFactor={1.17}
                        position={[0, 1.56, - 1.4]}
                        rotation-x={- 0.256}
                    >
                        <iframe src="https://leonsxia.github.io/XEngine/" />
                    </Html>
                </primitive>
                <Suspense fallback={null}>
                    <Text
                        font="./fonts/bangers-v20-latin-regular.woff"
                        fontSize={1}
                        position={[-2, 0.75, 0.75]}
                        rotation-y={1.25}
                        maxWidth={2}
                        textAlign="center"
                    >
                        LEON PONTIFEX
                    </Text>
                </Suspense>
            </Float>
        </PresentationControls>

    </>

};

useGLTF.preload(path);