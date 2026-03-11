import { useEffect, useState } from 'react';
import api from '../services/api';

const Row = ({ label, value, mono }) => (
    <div className="flex items-center justify-between py-3 border-b last:border-0 border-stroke">
        <div className="text-subink/80">{label}</div>
        <div className={`font-medium ${mono ? 'font-mono text-ink' : 'text-ink'}`}>{value || '—'}</div>
    </div>
);

const ProfilePage = () => {
    const [me, setMe] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api.get('/user/me').then(res => setMe(res.data));
    }, []);

    const changePassword = async () => {
        const newPassword = prompt('New password');
        if (!newPassword) return;
        setSaving(true);
        try {
            await api.patch('/user/password', { newPassword });
            alert('Password updated');
        } finally {
            setSaving(false);
        }
    };

    const deleteAccount = async () => {
        if (!confirm('Delete your account? This cannot be undone.')) return;
        await api.delete('/user/delete');
        localStorage.removeItem('token');
        window.location.replace('/register');
    };

    if (!me) return <p>Loading…</p>;

    return (
        <div className="flex flex-col gap-8">
            <h1 className="text-4xl font-semibold">Profile</h1>

            <div className="bg-white border border-stroke rounded-card shadow-soft p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h2 className="text-lg font-semibold mb-4">Account</h2>
                        <div className="bg-panel rounded-card p-4">
                            <Row label="Username"  value={me.username} />
                            <Row label="Email"     value={me.email || '—'} />
                        </div>
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold mb-4">Security</h2>
                        <div className="bg-panel rounded-card p-4 flex flex-col gap-3">
                            <button
                                onClick={changePassword}
                                disabled={saving}
                                className="rounded-pill bg-brand hover:bg-brand-dark text-white px-5 py-2 w-fit"
                            >
                                {saving ? 'Saving…' : 'Change password'}
                            </button>
                            <button
                                onClick={deleteAccount}
                                className="rounded-pill bg-white border border-stroke text-error px-5 py-2 w-fit hover:bg-red-50"
                            >
                                Delete account
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
