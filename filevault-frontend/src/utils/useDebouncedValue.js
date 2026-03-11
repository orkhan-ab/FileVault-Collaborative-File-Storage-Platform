import { useEffect, useState } from 'react';

export function useDebouncedValue(value, delayMs = 300) {
    const [v, setV] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setV(value), delayMs);
        return () => clearTimeout(t);
    }, [value, delayMs]);
    return v;
}
