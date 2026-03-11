export function getErrorMessage(err, fallback = 'Request failed.') {

    if (!err || !err.response) return 'Network error. Please try again.';

    const { status, statusText, data } = err.response || {};
    const title   = (data?.title || data?.error || '').toString();
    const message = (data?.message || data?.detail || '').toString();
    const code    = (data?.code || '').toString().toUpperCase();

    const t = title.toLowerCase();

    if (code === 'STORAGE_LIMIT_EXCEEDED' || /storage limit/i.test(title)) {
        return message || 'You have exceeded your storage limit.';
    }
    if (status === 413 || code === 'FILE_TOO_LARGE' || /too large|file size/i.test(t)) {
        return message || 'File is too large.';
    }
    if (status === 409 || code === 'DUPLICATE_FILE' || /duplicate/i.test(t)) {
        return message || 'A file with the same name already exists.';
    }
    if (status === 403 || /access denied|forbidden|not a member/i.test(t)) {
        return message || 'You do not have permission to do this.';
    }

    return message || title || statusText || fallback;
}
