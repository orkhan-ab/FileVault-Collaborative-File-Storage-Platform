import { formatSize } from '../utils/size';
import { formatDate } from '../utils/date';
import { downloadFile } from '../utils/download';

export default function FileTile({ file, isOwner, onRename, onDelete, onShare }) {
    const ext = (file?.originalName?.split('.').pop() || '').toUpperCase().slice(0, 3);

    const rename = () => {
        const newName = prompt('New file name:', file.originalName);
        if (!newName || newName === file.originalName) return;
        onRename?.(file, newName);
    };

    const del = () => {
        if (!confirm(`Delete "${file.originalName}"?`)) return;
        onDelete?.(file);
    };

    return (
        <div className="bg-white border border-stroke rounded-card shadow-soft p-6 flex flex-col gap-3 hover:border-brand/50 transition">
            <div className="flex items-center justify-between">
                <div className="h-14 w-14 rounded-full bg-brand/10 flex items-center justify-center text-brand text-lg font-semibold">
                    {ext || 'FILE'}
                </div>
                {isOwner && (
                    <span className="text-xs px-2 py-1 rounded-pill bg-panel text-subink/80 border border-stroke">
            You own this
          </span>
                )}
            </div>

            <div className="font-medium text-ink truncate" title={file.originalName}>
                {file.originalName}
            </div>

            <div className="text-sm text-subink/70 flex items-center justify-between">
                <span>{formatSize(file.size)}</span>
                <span>{formatDate(file.uploadedAt)}</span>
            </div>

            <div className="flex gap-3 pt-1">
                <button className="text-brand hover:underline" onClick={() => downloadFile(file)}>Download</button>
                {onRename && <button className="text-ink hover:underline" onClick={rename}>Rename</button>}
                {onDelete && <button className="text-error hover:underline" onClick={del}>Delete</button>}
                {onShare && <button className="text-indigo-600 hover:underline" onClick={() => onShare(file)}>Share</button>}
            </div>
        </div>
    );
}
