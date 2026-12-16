import './style.css';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { KeyboardControls } from '@react-three/drei';
import { Leva } from 'leva';
import Experience from './Experience';
import Interface from './Interface';

const root = ReactDOM.createRoot(document.querySelector('#root'));

root.render(
    <StrictMode>
        <Leva collapsed />
        <KeyboardControls map={[
            { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
            { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
            { name: 'leftward', keys: ['ArrowLeft', 'KeyA'] },
            { name: 'rightward', keys: ['ArrowRight', 'KeyD'] },
            { name: 'jump', keys: ['Space'] }
        ]}>
            <Canvas
                className="r3f"
                shadows
                camera={{
                    fov: 45,
                    near: 0.1,
                    far: 200,
                    position: [2.5, 4, 6]
                }}
            >
                <color attach="background" args={['#bdedfc']} />
                <Experience />
            </Canvas>
            <Interface />
        </KeyboardControls>
    </StrictMode>
);