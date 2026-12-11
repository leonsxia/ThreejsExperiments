import './style.css';
import ReactDom from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { CineonToneMapping, AgXToneMapping, ACESFilmicToneMapping, LinearSRGBColorSpace, SRGBColorSpace } from 'three';
import Experience from './Experience';

const root = ReactDom.createRoot(document.querySelector('#root'));

const cameraSettings = {
    fov: 45,
    near: 0.1,
    far: 200,
    position: [- 3, 2, 6]
};

root.render(
    <Canvas
        // flat
        // linear
        // dpr={[1, 2]}
        gl={{ 
            antialias: true,
            toneMapping: ACESFilmicToneMapping,
            outputColorSpace: SRGBColorSpace
        }}
        camera={cameraSettings}
    >
        <Experience />
    </Canvas>
);