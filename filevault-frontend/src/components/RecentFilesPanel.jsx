import { useEffect, useState } from 'react';
import api from '../services/api';
import { downloadFile } from '../utils/download';
import { formatSize } from '../utils/size';
import { formatDate } from '../utils/date';

const MAX_ITEMS = 12;

export default function RecentFilesPanel() {
    const [files, setFiles] = useState([]);

    useEffect(() => {
        api.get('/files/recent').then(res => {
            setFiles(res.data.slice(0, MAX_ITEMS));
        });
    }, []);

    return (
        <div className="bg-white border border-stroke rounded-card shadow-soft p-8">
            <h3 className="text-2xl font-semibold mb-5">Recent uploads</h3>
            <div className="flex flex-col gap-3 max-h-[76vh] overflow-auto pr-1">
                {files.map(f => <RecentItem key={f.id} file={f} />)}
                {!files.length && <div className="text-subink/70 text-sm">No recent files.</div>}
            </div>
        </div>
    );
}

function RecentItem({ file }) {
    const ext = (file.originalName?.split('.').pop() || '').toUpperCase().slice(0, 3);
    return (
        <div className="bg-white border border-stroke rounded-card shadow-soft p-5 flex items-center gap-5 hover:border-brand/50 transition">
            <div className="h-14 w-14 rounded-full bg-brand/10 flex items-center justify-center text-brand font-semibold shrink-0 text-lg">
                {ext || 'FILE'}
            </div>
            <div className="min-w-0 flex-1">
                <div className="font-medium text-ink truncate text-lg">{file.originalName}</div>
                <div className="text-xs text-subink/70">
                    {formatSize(file.size)} • {formatDate(file.uploadedAt)}
                </div>
            </div>
            <button className="text-brand hover:underline text-sm" onClick={() => downloadFile(file)}>
                Download
            </button>
        </div>
    );
}
