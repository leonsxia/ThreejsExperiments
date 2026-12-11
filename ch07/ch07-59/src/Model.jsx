import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js';
import { useGLTF, Clone } from '@react-three/drei';

export default function Model(props) {

    // const model = useLoader(
    //     GLTFLoader,
    //     './Hamburger/hamburger.glb',
    //     // './FlightHelmet/glTF/FlightHelmet.gltf',
    //     (loader) => {

    //         const dracoLoader = new DRACOLoader();
    //         dracoLoader.setDecoderPath(DRACO_GLTF_CONFIG);
    //         loader.setDRACOLoader(dracoLoader);

    //     }
    // );

    const model = useGLTF('./Hamburger/hamburger.glb');

    return <Clone object={model.scene} {...props} />;

};

useGLTF.preload('./Hamburger/hamburger.glb');