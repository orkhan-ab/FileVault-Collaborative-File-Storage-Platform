import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import FileTile from '../components/FileTile.jsx';
import GroupShareButton from '../components/GroupShareButton.jsx';
import { sortModes } from '../utils/sortModes.js';
import { useSort } from '../utils/useSort.js';

export default function CategoryPage() {
    const { name } = useParams();

    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { mode, comparator, cycleSort, setSortIdx } = useSort(sortModes);
    const [shareFileItem, setShareFileItem] = useState(null);
    const [shareOpen, setShareOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function fetchFiles() {
            setLoading(true);
            setError('');
            try {
                const res = await api.get(`/files/category/${encodeURIComponent(name ?? '')}`);
                if (!cancelled) setFiles(res.data ?? []);
            } catch (e) {
                if (!cancelled) setError('Failed to load files.');
                console.error(e);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        setSortIdx(0);
        fetchFiles();

        return () => {
            cancelled = true;
        };
    }, [name, setSortIdx]);

    const sorted = useMemo(() => {
        const arr = files.slice();
        arr.sort(comparator);
        return arr;
    }, [files, comparator]);

    const renameFile = useCallback(
        async (file, newName) => {
            try {
                const effective = newName ?? window.prompt('New file name:', file.originalName);
                if (!effective || effective === file.originalName) return;

                await api.patch(`/files/${file.id}/rename`, null, { params: { newName: effective } });

                setFiles(prev =>
                    prev.map(f => (f.id === file.id ? { ...f, originalName: effective } : f)),
                );
            } catch (e) {
                console.error(e);
                setError('Rename failed.');
            }
        },
        [],
    );

    const deleteFile = useCallback(async file => {
        try {
            const ok = window.confirm(`Delete "${file.originalName}"?`);
            if (!ok) return;

            await api.delete(`/files/${file.id}`);
            setFiles(prev => prev.filter(f => f.id !== file.id));
        } catch (e) {
            console.error(e);
            setError('Delete failed.');
        }
    }, []);

    const openShare = useCallback(file => {
        setShareFileItem(file);
        setShareOpen(true);
    }, []);

    const closeShare = useCallback(() => setShareOpen(false), []);

    const onShared = useCallback(() => {
        closeShare();
    }, [closeShare]);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-semibold text-ink">{name}</h2>
                <button
                    onClick={cycleSort}
                    className="rounded-pill border border-stroke bg-white px-4 py-2 text-sm"
                    type="button"
                >
                    Sort: {mode.label}
                </button>
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}
            {loading && <p>Loading…</p>}

            {!loading && !sorted.length && (
                <p className="text-subink/70">No files in this category.</p>
            )}

            {!loading && sorted.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {sorted.map(f => (
                        <FileTile
                            key={f.id}
                            file={f}
                            onRename={renameFile}
                            onDelete={deleteFile}
                            onShare={openShare}
                        />
                    ))}
                </div>
            )}
            <GroupShareButton
                open={shareOpen}
                file={shareFileItem}
                onClose={closeShare}
                onShared={onShared}
            />
        </div>
    );
}
