import { OrbitControls, SoftShadows } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { Perf } from 'r3f-perf';
import Lights from './Lights';
import { Level } from './Level';
import Player from './Player';
import useGame from './stores/useGame';

export default function Experience() {

    const blocksCount = useGame(state => state.blocksCount);
    const blocksSeed = useGame(state => state.blocksSeed);

    return <>

        <Perf position="top-left" />
        {/* <OrbitControls makeDefault /> */}
        <SoftShadows size={20} samples={100} focus={0} />

        <Physics
            // debug
        >
            <Lights />
            <Level count={blocksCount} seed={blocksSeed} />
            <Player />
        </Physics>

    </>;

};