import './style.css';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Color } from 'three';
import { Leva } from 'leva';
import Experience from './Experience.jsx';

const root = ReactDOM.createRoot(document.querySelector('#root'));

const created = (state) => {

    const { gl, scene } = state;
    // gl.setClearColor('#211d20', 1);
    // scene.background = new Color('#211d20');
    console.log('created');

};

root.render(
    <StrictMode>
        <Leva collapsed />
        <Canvas
            shadows
            camera={{
                fov: 45,
                near: 0.1,
                far: 200,
                position: [- 4, 3, 6]
            }}
        // onCreated={created}
        >
            <color args={['#211d20']} attach="background" />
            <Experience />
        </Canvas>
    </StrictMode>
);