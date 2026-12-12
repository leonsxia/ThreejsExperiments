import './style.css';
import ReactDOM from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import Experience from './Experience';

const root = ReactDOM.createRoot(document.querySelector('#root'));;

root.render(
    <Canvas
        flat        
        camera={{
            fov: 45,
            near: 0.1,
            far: 200,
            position: [15, 3, 15]
        }}
    >
        <color attach="background" args={['#211d20']} />
        <Experience />
    </Canvas>
);