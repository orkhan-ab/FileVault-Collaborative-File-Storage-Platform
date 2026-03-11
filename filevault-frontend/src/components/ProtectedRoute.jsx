import { Navigate, useLocation } from 'react-router-dom';
import { getToken, isTokenValid, clearToken } from '../utils/auth';

const ProtectedRoute = ({ children }) => {
    const loc = useLocation();
    const tok = getToken();

    if (!isTokenValid(tok)) {
        clearToken();
        const next = encodeURIComponent(loc.pathname + loc.search);
        return <Navigate to={`/login?next=${next}`} replace />;
    }
    return children;
};

export default ProtectedRoute;
