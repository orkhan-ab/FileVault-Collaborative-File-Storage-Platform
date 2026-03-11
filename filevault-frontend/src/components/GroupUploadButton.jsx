import { useRef, useState } from 'react';
import api from '../services/api';
import { PlusIcon } from '@heroicons/react/24/solid';
import { getErrorMessage } from '../utils/http';

const SpinnerSm = () => (
    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
        <path className="opacity-90" fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
    </svg>
);

export default function GroupUploadButton({ groupId, onUploaded }) {
    const inputRef = useRef(null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState(null);

    const handleSelect = async (e) => {
        const files = e.target.files;
        if (!files || !files.length) return;

        const formData = new FormData();
        for (let i = 0; i < files.length; i++) formData.append('files', files[i]);

        setBusy(true);
        setProgress(0);

        try {
            await api.post('/files/upload', formData, {
                params: { groupId },
                onUploadProgress: (evt) => {
                    if (evt.total) {
                        const pct = Math.round((evt.loaded * 100) / evt.total);
                        setProgress(pct);
                    } else {
                        setProgress(null);
                    }
                }
            });
            onUploaded?.();
        } catch (err) {
            alert(getErrorMessage(err, 'Upload failed.'));
        } finally {
            setBusy(false);
            setProgress(null);
            if (inputRef.current) inputRef.current.value = '';
        }
    };

    return (
        <>
            <input type="file" multiple ref={inputRef} className="hidden" onChange={handleSelect} />
            <button
                type="button"
                disabled={busy}
                onClick={() => !busy && inputRef.current?.click()}
                className="rounded-pill bg-brand text-white px-4 py-2 flex items-center gap-2 disabled:opacity-60"
            >
                {busy ? <SpinnerSm /> : <PlusIcon className="h-5 w-5" />}
                {busy ? (progress === null ? 'Uploading…' : `Uploading ${progress}%`) : 'Upload to group'}
            </button>
        </>
    );
}
