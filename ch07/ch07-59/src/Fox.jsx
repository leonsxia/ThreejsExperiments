import { useGLTF, useAnimations } from '@react-three/drei';
import { useEffect } from 'react';
import { useControls } from 'leva';

const path = './Fox/glTF/Fox.gltf';
export default function Fox(props) {

    const fox = useGLTF(path);
    const animations = useAnimations(fox.animations, fox.scene);
    const { animationName } = useControls({
        animationName: { options: animations.names }
    });

    useEffect(() => {

        fox.scene.traverse(object => {

            if (object.isMesh) {

                object.castShadow = true;
                object.receiveShadow = true;

            }

        });

    }, []);    

    useEffect(() => {

        const action = animations.actions[animationName];
        action
            .reset()
            .fadeIn(0.5)
            .play();  

        // cleanup old action when component is disposed
        return () => {

            action.fadeOut(0.5);

        };

    }, [animationName]);

    return <primitive object={fox.scene} {...props} />;

};

useGLTF.preload(path);