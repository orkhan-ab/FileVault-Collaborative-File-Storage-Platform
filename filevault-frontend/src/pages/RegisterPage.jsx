import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Logo from '../components/Logo';

const RegisterPage = () => {
    const nav = useNavigate();

    const [email, setEmail] = useState('');
    const [username, setUsername] = useState(''); // display name
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');

    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    const [ok, setOk] = useState('');

    const submit = async (e) => {
        e.preventDefault();
        setErr(''); setOk('');

        if (!email.trim() || !username.trim() || !password) {
            setErr('Please fill all fields.');
            return;
        }
        if (password !== confirm) {
            setErr('Passwords do not match.');
            return;
        }

        setBusy(true);
        try {
            await api.post('/auth/register', { email: email.trim(), username: username.trim(), password });
            setOk('Account created. You can sign in now.');
            setTimeout(() => nav('/login', { replace: true }), 600);
        } catch (e) {
            setErr(e.response?.data?.message || 'Registration failed');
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
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        placeholder="Username"
                        className="border border-stroke rounded-pill px-5 py-4 bg-white text-lg"
                        autoComplete="username"
                        required
                    />
                    <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Email"
                        className="border border-stroke rounded-pill px-5 py-4 bg-white text-lg"
                        autoComplete="email"
                        required
                    />
                    <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Password"
                        className="border border-stroke rounded-pill px-5 py-4 bg-white text-lg"
                        autoComplete="new-password"
                        required
                    />
                    <input
                        type="password"
                        value={confirm}
                        onChange={e => setConfirm(e.target.value)}
                        placeholder="Confirm password"
                        className="border border-stroke rounded-pill px-5 py-4 bg-white text-lg"
                        autoComplete="new-password"
                        required
                    />

                    <div className="text-xs text-subink/70 -mt-2">
                        Use at least 6 characters (letters & numbers).
                    </div>
                    {err && <div className="text-error text-sm">{err}</div>}
                    {ok && <div className="text-green-600 text-sm">{ok}</div>}

                    <button
                        type="submit"
                        disabled={busy}
                        className="mt-1 rounded-pill bg-brand hover:bg-brand-dark text-white px-6 py-3 text-lg disabled:opacity-60"
                    >
                        {busy ? 'Creating account…' : 'Create account'}
                    </button>
                </form>

                <div className="mt-5 text-sm text-subink text-center">
                    Already have an account?{' '}
                    <Link to="/login" className="text-brand hover:underline">
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
