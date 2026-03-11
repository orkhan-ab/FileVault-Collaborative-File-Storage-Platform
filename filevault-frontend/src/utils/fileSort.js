import { ts } from './date.js';

export function buildFileComparator(modeId) {
    switch (modeId) {
        case 'name_asc':
            return (a, b) => a.originalName.toLowerCase().localeCompare(b.originalName.toLowerCase());
        case 'name_desc':
            return (a, b) => b.originalName.toLowerCase().localeCompare(a.originalName.toLowerCase());
        case 'size_asc':
            return (a, b) => (a.size || 0) - (b.size || 0);
        case 'size_desc':
            return (a, b) => (b.size || 0) - (a.size || 0);
        case 'date_asc':
            return (a, b) => ts(a.uploadedAt) - ts(b.uploadedAt);
        case 'date_desc':
        default:
            return (a, b) => ts(b.uploadedAt) - ts(a.uploadedAt);
    }
}
