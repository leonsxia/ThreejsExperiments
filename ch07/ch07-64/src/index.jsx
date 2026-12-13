import './style.css';
import ReactDOM from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import Experience from './Experience';

const root = ReactDOM.createRoot(document.querySelector('#root'));;

root.render(
    <Canvas
        shadows
        camera={{
            fov: 45,
            near: 0.1,
            far: 2000,
            position: [- 3, 1.5, 4]
        }}
    >
        <color attach="background" args={['#241a1a']} />
        <Experience />
    </Canvas>
);