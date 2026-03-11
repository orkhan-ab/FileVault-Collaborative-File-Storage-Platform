import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

export default function GroupShareModal({ open, file, onClose, onShared }) {
    const [groups, setGroups] = useState([]);
    const [filter, setFilter] = useState('');
    const [selected, setSelected] = useState(null);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return;

        setError('');
        setSelected(null);
        setFilter('');
        setGroups([]);
        setFetching(true);

        const controller = new AbortController();

        (async () => {
            try {
                const res = await api.get('/groups', { signal: controller.signal });
                setGroups(Array.isArray(res.data) ? res.data : []);
            } catch (e) {
                if (controller.signal.aborted) return;
                setError('Failed to load groups.');
                setGroups([]);
                console.error(e);
            } finally {
                if (!controller.signal.aborted) setFetching(false);
            }
        })();

        return () => controller.abort();
    }, [open]);

    const filtered = useMemo(() => {
        const q = filter.trim().toLowerCase();
        if (!q) return groups;
        return groups.filter(g => g.name?.toLowerCase().includes(q));
    }, [groups, filter]);

    const handleOverlayClick = useCallback(
        (e) => {
            if (e.target === e.currentTarget) onClose?.();
        },
        [onClose]
    );

    const handleSubmit = useCallback(async () => {
        if (!file || !selected) return;
        try {
            setLoading(true);
            await api.post(`/files/${file.id}/share`, null, { params: { groupId: selected } });
            onShared?.({ fileId: file.id, groupId: selected });
            onClose?.();
        } catch (e) {
            const title = e?.response?.data?.title;
            setError(title || 'Failed to share.');
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [file, selected, onShared, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            aria-modal="true"
            role="dialog"
            aria-labelledby="share-title"
            onClick={handleOverlayClick}
        >
            <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" />
            <div
                className="relative w-full max-w-lg bg-white rounded-card border border-stroke shadow-elevated p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between mb-4">
                    <div className="min-w-0">
                        <h3 id="share-title" className="text-xl font-semibold text-ink">Share file</h3>
                        <p className="text-sm text-subink/70 truncate" title={file?.originalName || ''}>
                            {file?.originalName || '—'}
                        </p>
                    </div>
                    <button
                        type="button"
                        className="text-subink hover:text-ink px-2 py-1 rounded-pill border border-stroke"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ✕
                    </button>
                </div>

                <div className="mb-3">
                    <input
                        type="text"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder="Search groups…"
                        className="w-full rounded-md border border-stroke px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                    />
                </div>

                <div className="max-h-64 overflow-auto rounded-md border border-stroke">
                    {fetching ? (
                        <div className="p-4 text-sm text-subink/70">Loading groups…</div>
                    ) : filtered.length ? (
                        <ul className="divide-y divide-stroke/70">
                            {filtered.map((g) => {
                                const id = String(g.id);
                                const inputId = `grp-${id}`;
                                return (
                                    <li
                                        key={id}
                                        className="flex items-center justify-between px-3 py-2 hover:bg-panel/60"
                                    >
                                        <label htmlFor={inputId} className="flex items-center gap-3 cursor-pointer select-none">
                                            <input
                                                id={inputId}
                                                type="radio"
                                                name="group"
                                                checked={selected === id}
                                                onChange={() => setSelected(id)}
                                                className="accent-brand"
                                            />
                                            <div>
                                                <div className="text-sm font-medium text-ink">{g.name}</div>
                                                {g.description && (
                                                    <div className="text-xs text-subink/70">{g.description}</div>
                                                )}
                                            </div>
                                        </label>
                                        {g.memberCount != null && (
                                            <span className="text-xs text-subink/70">{g.memberCount} members</span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="p-4 text-sm text-subink/70">No groups found.</div>
                    )}
                </div>

                {error && <div className="mt-3 text-sm text-error">{error}</div>}

                <div className="mt-5 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        className="px-4 py-2 rounded-md border border-stroke text-ink bg-white hover:bg-panel"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="px-4 py-2 rounded-md bg-brand text-white hover:opacity-90 disabled:opacity-50"
                        onClick={handleSubmit}
                        disabled={!selected || loading}
                    >
                        {loading ? 'Sharing…' : 'Share'}
                    </button>
                </div>
            </div>
        </div>
    );
}
