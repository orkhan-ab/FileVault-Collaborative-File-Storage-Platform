import { useState } from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import api from '../services/api';
import Logo from '../components/Logo';
import {setToken} from "../utils/auth.js";

const LoginPage = () => {
    const nav = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    const [sp] = useSearchParams();
    const next = sp.get('next') || '/dashboard';


    const submit = async (e) => {
        e.preventDefault();
        setBusy(true); setErr('');
        try {
            const { data } = await api.post('/auth/login', { email, password });
            setToken(data.token);
            nav(next, { replace: true });
        } catch (e) {
            setErr(e.response?.data?.message || 'Login failed');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-surface p-6">
            <div className="w-full max-w-lg bg-white border border-stroke rounded-card shadow-soft p-10">
                {/* Big logo */}
                <div className="flex flex-col items-center mb-8">
                    <Logo size="text-5xl" />
                    <div className="mt-2 text-subink/70">Secure cloud storage</div>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-4">
                    <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Email"
                        className="border border-stroke rounded-pill px-5 py-4 bg-white text-lg"
                        required
                    />
                    <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Password"
                        className="border border-stroke rounded-pill px-5 py-4 bg-white text-lg"
                        required
                    />

                    {err && <div className="text-error text-sm">{err}</div>}

                    <button
                        type="submit"
                        disabled={busy}
                        className="rounded-pill bg-brand hover:bg-brand-dark text-white px-6 py-3 text-lg disabled:opacity-60"
                    >
                        {busy ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>

                <div className="mt-5 text-sm text-subink text-center">
                    Don’t have an account?{' '}
                    <Link to="/register" className="text-brand hover:underline">
                        Create one
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
