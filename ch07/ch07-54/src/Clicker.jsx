import { useState, useEffect, useRef } from 'react';

export default function Clicker({ keyName, color, increment }) {

    console.log(`render: ${keyName}`);
    const [count, setCount] = useState(parseInt(localStorage.getItem(keyName) ?? 0));

    const buttonRef = useRef();

    const buttonClick = () => {
        setCount(count + 1);
        increment();
    };

    useEffect(() => {

        console.log(`first render: ${keyName}`);
        console.log(buttonRef);

        // clean up function
        return () => {
            console.log(`dispose: ${keyName}`);
            localStorage.removeItem(keyName);
        }

    }, []);

    useEffect(() => {

        localStorage.setItem(keyName, count);

    }, [count]);

    return <div>
        <div style={{ color }}>Clicks count: {count}</div>
        <button ref={buttonRef} onClick={buttonClick}>Click me</button>
    </div>;

};