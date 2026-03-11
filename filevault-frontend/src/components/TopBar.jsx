import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import LogoutButton from "./LogoutButton.jsx";

const TopBar = () => {
    const nav = useNavigate();
    const loc = useLocation();
    const [sp] = useSearchParams();

    const [q, setQ] = useState('');
    useEffect(() => {
        if (loc.pathname === '/dashboard') setQ(sp.get('q') || '');
        else setQ('');
    }, [loc.pathname, sp]);

    const submit = (e) => {
        e.preventDefault();
        const query = q.trim();
        if (query.length >= 2) {
            nav({ pathname: '/dashboard', search: `?q=${encodeURIComponent(query)}` });
        } else {
            nav('/dashboard');
        }
    };

    const clear = () => {
        setQ('');
        nav('/dashboard', { replace: true });
    };

    return (
        <div className="w-full flex items-center justify-between p-7 bg-white shadow-soft">
            <form onSubmit={submit} className="flex-1 max-w-3xl relative">
                <input
                    type="search"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    placeholder="Search…"
                    className="w-full rounded-pill bg-white border border-stroke px-6 py-4 text-lg shadow-soft
                     focus:outline-none focus:ring-2 focus:ring-brand/40"
                />
                {q && (
                    <button
                        type="button"
                        onClick={clear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-subink/60 hover:text-brand"
                        aria-label="Clear"
                        title="Clear"
                    >
                    </button>
                )}
            </form>

            <div className="flex items-center gap-3">
                <LogoutButton />
            </div>
        </div>
    );
};

export default TopBar;
