import { OrbitControls, Text3D, Center, useMatcapTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useState, useEffect, useRef } from 'react';
import { Perf } from 'r3f-perf';
import { TorusGeometry, MeshMatcapMaterial, SRGBColorSpace } from 'three';

const torusGeometry = new TorusGeometry(1, 0.6, 16, 32);
const material = new MeshMatcapMaterial();

export default function Experience() {

    const [matcapTexture] = useMatcapTexture('7B5254_E9DCC7_B19986_C8AC91', 256);
    // const [torusGeometry, setTorusGeometry] = useState();
    // const [material, setMaterial] = useState();

    // const donutsGroup = useRef();
    const donuts = useRef([]);

    useEffect(() => {

        matcapTexture.colorSpace = SRGBColorSpace;
        matcapTexture.needsUpdate = true;
        material.matcap = matcapTexture;
        material.needsUpdate = true;

    }, []);

    useFrame((state, delta) => {

        // for (const donut of donutsGroup.current.children) {

        //     donut.rotation.y += delta * 0.2;

        // }

        for (const donut of donuts.current) {

            donut.rotation.y += delta * 0.2;

        }

    });

    return <>

        <Perf position="top-left" />

        <OrbitControls makeDefault />

        {/* <torusGeometry ref={setTorusGeometry} />
        <meshMatcapMaterial ref={setMaterial} matcap={matcapTexture} /> */}

        <Center>
            <Text3D
                material={material}
                font="./fonts/helvetiker_regular.typeface.json"
                size={0.75}
                height={0.5}
                curveSegments={12}
                bevelEnabled
                bevelThickness={0.02}
                bevelSize={0.02}
                bevelOffset={0}
                bevelSegments={5}
            >
                HELLO R3F
            </Text3D>
        </Center>

        {[...Array(100)].map((value, index) =>
            <mesh
                ref={(element) => { donuts.current[index] = element; }}
                key={index}
                geometry={torusGeometry}
                material={material}
                position={[
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                ]}
                scale={0.2 + Math.random() * 0.2}
                rotation={[
                    Math.random() * Math.PI,
                    Math.random() * Math.PI,
                    0
                ]}
            >
            </mesh>
        )}


    </>;

};