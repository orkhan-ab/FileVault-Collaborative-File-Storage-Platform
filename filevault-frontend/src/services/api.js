import axios from 'axios';
import { getToken, clearToken, currentPathWithQuery } from '../utils/auth';

const api = axios.create({
    baseURL: 'http://localhost:8080',
    withCredentials: false,
});

api.interceptors.request.use((config) => {
    const tok = getToken();
    if (tok) config.headers.Authorization = `Bearer ${tok}`;
    return config;
});

let redirecting = false;
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const status = err?.response?.status;
        const url = (err?.config?.url || '').toString();

        const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register');

        if (!isAuthEndpoint && (status === 401 || status === 403) && !redirecting) {
            redirecting = true;
            clearToken();
            const next = encodeURIComponent(currentPathWithQuery());
            window.location.assign(`/login?next=${next}`);
            return new Promise(() => {});
        }

        return Promise.reject(err);
    }
);

export default api;
