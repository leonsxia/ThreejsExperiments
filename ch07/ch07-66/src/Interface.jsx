import { useRef, useEffect } from 'react';
import { useKeyboardControls } from '@react-three/drei';
import { addEffect } from '@react-three/fiber';
import useGame from './stores/useGame';

export default function Interface() {

    const forward = useKeyboardControls(state => state.forward);
    const backward = useKeyboardControls(state => state.backward);
    const leftward = useKeyboardControls(state => state.leftward);
    const rightward = useKeyboardControls(state => state.rightward);
    const jump = useKeyboardControls(state => state.jump);

    const restart = useGame(state => state.restart);
    const phase = useGame(state => state.phase);

    const time = useRef();

    useEffect(() => {

        const unsubscribeEffect = addEffect(() => {

            const state = useGame.getState();

            let elapsed = 0;
            
            if (state.phase === 'ready' && time.current.textContent === '0.00') {

                return;

            } else if (state.phase === 'playing') {

                elapsed = Date.now() - state.startTime;

            } else if (state.phase === 'ended') {

                elapsed = state.endTime - state.startTime;

            }

            elapsed /= 1000;
            elapsed = elapsed.toFixed(2);

            if (time.current) {

                time.current.textContent = elapsed;

            }

        });

        return () => {

            unsubscribeEffect();

        }

    }, []);

    return <div className={["interface"]}>

        {/* time */}
        <div ref={time} className="time">0.00</div>

        {/* restart */}
        {phase === 'ended' && <div className="restart" onClick={restart}>RESTART</div>}

        {/* controls */}
        <div className="controls">
            <div className="raw">
                <div className={`key ${ forward ? 'active' : ''}`}></div>
            </div>
            <div className="raw">
                <div className={`key ${ leftward ? 'active' : ''}`}></div>
                <div className={`key ${ backward ? 'active' : ''}`}></div>
                <div className={`key ${ rightward ? 'active' : ''}`}></div>
            </div>
            <div className="raw">
                <div className={`key large ${ jump ? 'active' : ''}`}></div>
            </div>
        </div>

    </div>;

};