import { useState, useMemo } from 'react';
import Clicker from './Clicker';
import People from './People';

export default function App({ children, clickersCount }) {

    const [hasClicker, setHasClicker] = useState(true);
    const colors = useMemo(() => {

        const colors = [];
        for (let i = 0; i < clickersCount; i++) {
            colors.push(`hsl(${Math.random() * 360}deg, 100%, 70%)`);
        }

        return colors;

    }, [clickersCount]);
    
    const [count, setCount] = useState(0);

    const toggleClicker = () => {

        setHasClicker(!hasClicker);

    };

    const increment = () => {

        setCount(count + 1);

    };

    return <>
        {children}
        <button onClick={toggleClicker}>{hasClicker ? 'Hide' : 'Show'} Clicker</button>
        <div>Total count: {count}</div>
        {hasClicker && <>
            {[...Array(clickersCount)].map((_, i) =>
                <Clicker key={i} keyName={`count${i}`} color={colors[i % colors.length]} increment={increment} />
            )}
            {/* <Clicker keyName='countA' color={colors[0]} increment={increment} />
            <Clicker keyName='countB' color={colors[1]} increment={increment} />
            <Clicker keyName='countC' color={colors[2]} increment={increment} /> */}
        </>}
        <People />
    </>;

};