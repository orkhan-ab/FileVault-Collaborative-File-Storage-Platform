import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { downloadFile } from '../utils/download';
import { PencilSquareIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { formatSize } from '../utils/size';

const TOTAL_LIMIT_MB = 150; // total size limit
const MAX_FILE_MB   = 50;   // per-file limit

const DashboardContent = () => {
    const [sp, setSp] = useSearchParams();
    const q = (sp.get('q') || '').trim();

    const [usage, setUsage] = useState({ usedBytes: 0 });
    const [categories, setCategories] = useState([]);
    const [searchFiles, setSearchFiles] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);

    useEffect(() => {
        api.get('/files/usage').then(res => setUsage(res.data));

        api.get('/files/personal').then(res => {
            const files = res.data;
            const map = {};
            files.forEach(f => {
                const cat = f.category || 'Others';
                map[cat] = map[cat] || { count: 0, size: 0 };
                map[cat].count += 1;
                map[cat].size += f.size || 0;
            });
            const arr = Object.entries(map).map(([name, obj]) => ({
                name,
                count: obj.count,
                size: formatSize(obj.size)
            }));

            setCategories(arr);
        });
    }, []);

    useEffect(() => {
        if (q.length < 2) {
            setSearchFiles([]);
            setSearchLoading(false);
            return;
        }
        setSearchLoading(true);
        const t = setTimeout(() => {
            api.get('/files/search', { params: { q } })
                .then(res => setSearchFiles(res.data))
                .finally(() => setSearchLoading(false));
        }, 300);
        return () => clearTimeout(t);
    }, [q]);

    // ---- circle 150 MB total ----
    const usedBytes = Number(usage?.usedBytes) || 0;
    const totalBytes = TOTAL_LIMIT_MB * 1024 * 1024;
    const rawPct = totalBytes > 0 ? (usedBytes / totalBytes) * 100 : 0;
    const usedPct = clamp(rawPct, 0, 100);
    const pctLabel = usedPct > 0 && usedPct < 1 ? usedPct.toFixed(1) : Math.round(usedPct);

    const clearSearch = () => {
        sp.delete('q');
        setSp(sp, { replace: true });
    };

    const renameFile = async (file) => {
        const newName = prompt('New file name:', file.originalName);
        if (!newName || newName === file.originalName) return;
        await api.patch(`/files/${file.id}/rename`, null, { params: { newName } });
        setSearchFiles(searchFiles.map(f => f.id === file.id ? { ...f, originalName: newName } : f));
    };

    const deleteFile = async (file) => {
        if (!confirm(`Delete "${file.originalName}"?`)) return;
        await api.delete(`/files/${file.id}`);
        setSearchFiles(searchFiles.filter(f => f.id !== file.id));
    };

    const searching = q.length >= 2;

    return (
        <div className="flex flex-col gap-10">
            {/* Search results */}
            {searching && (
                <div className="bg-white rounded-card shadow-soft border border-stroke p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-semibold">
                            Search results <span className="text-subink/70 font-normal">for “{q}”</span>
                        </h3>
                        <button
                            className="flex items-center gap-1 text-subink hover:text-brand text-sm"
                            onClick={clearSearch}
                            title="Clear search"
                        >
                            <XMarkIcon className="h-5 w-5" /> Clear
                        </button>
                    </div>

                    {searchLoading && <p>Searching…</p>}

                    {!searchLoading && (
                        searchFiles.length
                            ? <SearchResultsTable files={searchFiles} renameFile={renameFile} deleteFile={deleteFile} />
                            : <p className="text-subink/70">No matches found.</p>
                    )}
                </div>
            )}

            {!searching && (
                <>
                    <div className="flex flex-col items-center">
                        <StorageCircle
                            percent={usedPct}
                            label={`${formatSize(usedBytes)} / 150 MB`}  // total fixed to 150 MB
                            size={260}
                            stroke={18}
                        />

                        <div className="mt-3 text-base md:text-lg text-subink">{pctLabel}% used</div>

                        <div className="mt-2 flex items-center gap-2 flex-wrap justify-center">
              <span className="text-xs px-3 py-1 rounded-pill bg-panel text-subink/80 border border-stroke">
                Total limit: {TOTAL_LIMIT_MB} MB
              </span>
                            <span className="text-xs px-3 py-1 rounded-pill bg-panel text-subink/80 border border-stroke">
                Max per file: {MAX_FILE_MB} MB
              </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {categories.map(cat => (
                            <div
                                key={cat.name}
                                className="bg-white rounded-card shadow-soft border border-stroke p-6 text-center"
                            >
                                <div className="text-brand text-lg font-semibold">{cat.name}</div>
                                <div className="mt-1 text-subink">{cat.count} files</div>
                                <div className="text-sm text-subink/70">{cat.size}</div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

/* Circle */
const StorageCircle = ({ percent, label, size = 200, stroke = 14 }) => {
    const R = size / 2 - stroke;
    const C = 2 * Math.PI * R;
    const p = Number.isFinite(percent) ? clamp(percent, 0, 100) : 0;
    const pForArc = p > 0 && p < 1 ? 1 : p;
    const offset = C * (1 - pForArc / 100);

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                <circle cx={size/2} cy={size/2} r={R} stroke="#E5E7EB" strokeWidth={stroke} fill="none" />
                <circle
                    cx={size/2} cy={size/2} r={R}
                    stroke="#FA7275" strokeWidth={stroke} fill="none"
                    strokeDasharray={C} strokeDashoffset={offset}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-xl font-semibold text-ink text-center px-2">
                {label}
            </div>
        </div>
    );
};

const SearchResultsTable = ({ files, renameFile, deleteFile }) => (
    <table className="w-full text-sm">
        <thead>
        <tr className="text-left border-b">
            <th className="py-3">Name</th>
            <th className="py-3">Category</th>
            <th className="py-3">Size</th>
            <th className="py-3">Actions</th>
        </tr>
        </thead>
        <tbody>
        {files.map(f => (
            <tr key={f.id} className="border-b last:border-0">
                <td className="py-3 pr-4">{f.originalName}</td>
                <td className="py-3 pr-4">{f.category}</td>
                <td className="py-3 pr-4">{formatSize(f.size)}</td>
                <td className="py-3 flex gap-4 items-center">
                    <button onClick={() => downloadFile(f)} className="text-brand hover:underline">Download</button>
                    <button onClick={() => renameFile(f)} title="Rename">
                        <PencilSquareIcon className="h-5 w-5 text-subink hover:text-brand" />
                    </button>
                    <button onClick={() => deleteFile(f)} title="Delete">
                        <TrashIcon className="h-5 w-5 text-subink hover:text-error" />
                    </button>
                </td>
            </tr>
        ))}
        </tbody>
    </table>
);

export default DashboardContent;
