import { clearToken } from '../utils/auth';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function LogoutButton({ className = '' }) {
    const nav = useNavigate();

    const onLogout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (_) {
        } finally {
            clearToken();
            nav('/login', { replace: true });
        }
    };

    return (
        <button
            onClick={onLogout}
            className={`inline-flex items-center gap-2 rounded-pill bg-panel border border-stroke px-4 py-2 text-ink hover:bg-white ${className}`}
            title="Log out"
        >
            <span>Logout</span>
        </button>
    );
}
