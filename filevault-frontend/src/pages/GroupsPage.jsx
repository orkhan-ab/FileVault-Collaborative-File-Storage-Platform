import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getErrorMessage } from '../utils/http';

const GroupsPage = () => {
    const [groups, setGroups] = useState([]);
    const [createName, setCreateName] = useState('');
    const [inviteUrl, setInviteUrl] = useState('');
    const [busy, setBusy] = useState(false);
    const [me, setMe] = useState(null);

    const load = () =>
        Promise.all([api.get('/groups'), api.get('/user/me')]).then(([g, u]) => {
            setGroups(g.data);
            setMe(u.data);
        });

    useEffect(() => { load(); }, []);

    const isOwner = (g) => me && g.ownerId === me.id;

    const createGroup = async (e) => {
        e.preventDefault();
        if (!createName.trim()) return;
        setBusy(true);
        try {
            await api.post('/groups', null, { params: { name: createName.trim() } });
            setCreateName('');
            await load();
        } catch (e) {
            alert(getErrorMessage(e, 'Failed to create group'));
        } finally { setBusy(false); }
    };

    const joinViaInvite = async (e) => {
        e.preventDefault();
        const raw = inviteUrl.trim();
        if (!raw) return;
        let token = raw;
        // allow full URL or raw token
        try { const u = new URL(raw); token = u.searchParams.get('token') || raw; } catch {}
        if (!token) { alert('Invalid invite link.'); return; }

        setBusy(true);
        try {
            await api.post('/groups/invites/join', null, { params: { token } });
            setInviteUrl('');
            await load();
            alert('Joined the group!');
        } catch (e) {
            alert(getErrorMessage(e, 'Failed to join via invite'));
        } finally { setBusy(false); }
    };

    const copyInvite = async (g) => {
        try {
            const { data } = await api.post(`/groups/${g.id}/invites`);
            await navigator.clipboard.writeText(data.url);
            alert('Invite link copied to clipboard');
        } catch (e) {
            alert(getErrorMessage(e, 'Failed to create invite link'));
        }
    };

    const leaveGroup = async (g) => {
        if (!confirm(`Leave group "${g.name}"?`)) return;
        setBusy(true);
        try {
            await api.post(`/groups/${g.id}/leave`);
            await load();
        } catch (e) {
            alert(getErrorMessage(e, 'Failed to leave group'));
        } finally { setBusy(false); }
    };

    const deleteGroup = async (g) => {
        if (!confirm(`Delete group "${g.name}"? (Owner only)`)) return;
        setBusy(true);
        try {
            await api.delete(`/groups/${g.id}`);
            await load();
        } catch (e) {
            alert(getErrorMessage(e, 'Failed to delete group'));
        } finally { setBusy(false); }
    };

    return (
        <div className="flex gap-6">
            <div className="flex-1">
                <h2 className="text-3xl font-semibold text-ink mb-6">Groups</h2>

                {/* Create group */}
                <form onSubmit={createGroup} className="bg-white border border-stroke rounded-card shadow-soft p-5 mb-4 max-w-xl">
                    <div className="font-semibold mb-2">Create a group</div>
                    <div className="flex gap-2">
                        <input
                            value={createName}
                            onChange={e => setCreateName(e.target.value)}
                            className="border border-stroke rounded px-3 py-2 flex-1"
                            placeholder="Group name"
                        />
                        <button className="rounded-pill bg-brand text-white px-4 py-2 disabled:opacity-60" disabled={busy}>
                            Create
                        </button>
                    </div>
                </form>

                {/* Join via invite link */}
                <form onSubmit={joinViaInvite} className="bg-white border border-stroke rounded-card shadow-soft p-5 mb-6 max-w-xl">
                    <div className="font-semibold mb-2">Join with invite link</div>
                    <div className="flex gap-2">
                        <input
                            value={inviteUrl}
                            onChange={e => setInviteUrl(e.target.value)}
                            className="border border-stroke rounded px-3 py-2 flex-1"
                            placeholder="Paste invite URL (or token)"
                        />
                        <button className="rounded-pill bg-gray-800 text-white px-4 py-2 disabled:opacity-60" disabled={busy}>
                            Join
                        </button>
                    </div>
                </form>

                {/* List */}
                <div className="bg-white border border-stroke rounded-card shadow-soft p-5">
                    <div className="font-semibold mb-3">My groups</div>
                    {groups.length === 0 && <div className="text-sm text-subink/70">You are not in any groups yet.</div>}
                    <div className="space-y-3">
                        {groups.map(g => (
                            <div key={g.id} className="flex items-center justify-between border border-stroke rounded px-3 py-2">
                                <div className="min-w-0">
                                    <div className="font-medium truncate">{g.name}</div>
                                    <div className="text-xs text-subink/70">
                                        Owner: {g.ownerName} • Members: {g.memberCount}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link to={`/groups/${g.id}`} className="text-brand hover:underline">View</Link>
                                    {isOwner(g) && (
                                        <button onClick={() => copyInvite(g)} className="rounded-pill bg-brand text-white px-3 py-1.5">
                                            Copy invite link
                                        </button>
                                    )}
                                    <button onClick={() => leaveGroup(g)} className="text-ink hover:underline" disabled={busy}>
                                        Leave
                                    </button>
                                    <button onClick={() => deleteGroup(g)} className="text-error hover:underline" disabled={busy} title="Owner only">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default GroupsPage;
