import api from '../services/api';

export async function downloadFile(file) {
    const res = await api.get(`/files/download/${file.id}`, {
        responseType: 'blob'
    });

    const url = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.originalName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
