import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import GroupUploadButton from '../components/GroupUploadButton';
import FileTile from '../components/FileTile.jsx';
import { getErrorMessage } from '../utils/http';
import { sortModes } from '../utils/sortModes.js';
import { useSort } from '../utils/useSort.js';
import { useDebouncedValue } from '../utils/useDebouncedValue.js';

export default function GroupFilesPage() {
    const { groupId } = useParams();
    const [group, setGroup] = useState(null);
    const [files, setFiles] = useState([]);
    const [me, setMe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');

    const debouncedQ = useDebouncedValue(q, 300);
    const { sortIdx, mode, comparator, cycleSort, setSortIdx } = useSort(sortModes);

    const iOwnFile = (file) => me && file.ownerId === me.id;
    const iOwnGroup = group && me && group.ownerId === me.id;

    const copyInvite = async () => {
        try {
            const { data } = await api.post(`/groups/${groupId}/invites`);
            await navigator.clipboard.writeText(data.url);
            alert('Invite link copied to clipboard');
        } catch (e) {
            alert(getErrorMessage(e, 'Failed to create invite link'));
        }
    };

    const load = () => {
        setLoading(true);
        const hasQuery = debouncedQ.trim().length >= 2;
        const req = hasQuery
            ? Promise.all([
                api.get(`/groups/${groupId}`),
                api.get(`/files/group/${groupId}/search`, { params: { q: debouncedQ.trim() } }),
                api.get('/user/me'),
            ])
            : Promise.all([
                api.get(`/groups/${groupId}`),
                api.get(`/files/group/${groupId}`),
                api.get('/user/me'),
            ]);

        req.then(([g, f, u]) => {
            setGroup(g.data);
            setFiles(f.data);
            setMe(u.data);
        }).finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, [groupId, debouncedQ]);
    useEffect(() => { setSortIdx(0); }, [groupId]);

    const sorted = useMemo(() => {
        const arr = [...files];
        arr.sort(comparator);
        return arr;
    }, [files, comparator]);

    const renameFile = async (file, newNamePrompt) => {
        const newName = newNamePrompt ?? prompt('New file name:', file.originalName);
        if (!newName || newName === file.originalName) return;
        await api.patch(`/files/${file.id}/rename`, null, { params: { newName } });
        setFiles(prev => prev.map(f => f.id === file.id ? { ...f, originalName: newName } : f));
    };

    const deleteFile = async (file) => {
        if (!confirm(`Delete "${file.originalName}"?`)) return;
        await api.delete(`/files/${file.id}`);
        setFiles(prev => prev.filter(f => f.id !== file.id));
    };

    return (
        <div className="flex flex-col gap-8">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <h1 className="text-3xl md:text-4xl font-semibold">{group ? group.name : 'Group'}</h1>

                <div className="flex items-center gap-3">
                    <input
                        value={q}
                        onChange={e => setQ(e.target.value)}
                        placeholder="Search in this group…"
                        className="border border-stroke rounded-pill px-4 py-2 bg-white w-64"
                    />
                    <button
                        onClick={cycleSort}
                        className="rounded-pill border border-stroke bg-white px-4 py-2 text-sm"
                        title="Change sort order"
                    >
                        Sort: {mode.label}
                    </button>
                    {iOwnGroup && (
                        <button
                            onClick={copyInvite}
                            className="rounded-pill bg-brand text-white px-4 py-2"
                            title="Copy invite link"
                        >
                            Copy invite link
                        </button>
                    )}
                    <GroupUploadButton groupId={groupId} onUploaded={load} />
                </div>
            </div>

            {q.trim().length > 0 && q.trim().length < 2 && (
                <p className="text-sm text-subink/70">Type at least 2 characters to search.</p>
            )}

            {loading && <p>Loading…</p>}

            {!loading && (
                sorted.length ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {sorted.map(f => (
                            <FileTile
                                key={f.id}
                                file={f}
                                isOwner={iOwnFile(f)}
                                onRename={(file, newName) => renameFile(file, newName)}
                                onDelete={deleteFile}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="text-subink/70">
                        No files{debouncedQ.trim().length >= 2 ? ' match your search' : ''}.
                    </p>
                )
            )}
        </div>
    );
}
