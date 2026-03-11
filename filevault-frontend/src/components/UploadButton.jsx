import { useRef, useState } from 'react';
import api from '../services/api';
import { PlusIcon } from '@heroicons/react/24/solid';
import { getErrorMessage } from '../utils/http';

const Spinner = () => (
    <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
        <path className="opacity-90" fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
    </svg>
);

const UploadButton = () => {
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
                onUploadProgress: (evt) => {
                    if (evt.total) {
                        const pct = Math.round((evt.loaded * 100) / evt.total);
                        setProgress(pct);
                    } else {
                        setProgress(null);
                    }
                }
            });
            window.location.reload();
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
            <input
                type="file"
                multiple
                className="hidden"
                ref={inputRef}
                onChange={handleSelect}
            />

            <button
                onClick={() => !busy && inputRef.current?.click()}
                disabled={busy}
                className="fixed bottom-10 right-10 bg-gradient-to-br from-brand to-brand-dark
                   text-white p-6 rounded-full shadow-pill hover:brightness-105
                   disabled:opacity-60"
                title={busy ? 'Uploading…' : 'Upload'}
                aria-busy={busy}
            >
                {busy ? <Spinner /> : <PlusIcon className="h-8 w-8" />}
            </button>

            {busy && (
                <div className="fixed bottom-28 right-10 bg-white border border-stroke rounded-card shadow-soft px-4 py-3 flex items-center gap-3">
                    <Spinner />
                    <div className="text-sm">
                        {progress === null ? 'Uploading…' : `Uploading ${progress}%`}
                    </div>
                </div>
            )}
        </>
    );
};

export default UploadButton;
