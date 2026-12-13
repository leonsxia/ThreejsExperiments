import './style.css';
import ReactDOM from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Bvh } from '@react-three/drei';
import Experience from './Experience';

const root = ReactDOM.createRoot(document.querySelector('#root'));;

root.render(
    <Canvas
        shadows
        camera={{
            fov: 45,
            near: 0.1,
            far: 200,
            position: [- 4, 3, 6]
        }}
        onPointerMissed={() => { console.log('you missed!') }}
    >
        <color attach="background" args={['#211d20']} />
        <Bvh>
            <Experience />
        </Bvh>
    </Canvas>
);