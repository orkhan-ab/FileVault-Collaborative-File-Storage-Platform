import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CategoryPage from './pages/CategoryPage';
import GroupsPage from './pages/GroupsPage';
import GroupFilesPage from './pages/GroupFilesPage';
import ProfilePage from './pages/ProfilePage';
import AppLayout from "./components/AppLayout.jsx";
import AcceptInvitePage from "./pages/AcceptInvitePage.jsx";

function App() {
    return (
        <Router>
            <Routes>
                {/* public */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* protected + with layout */}
                <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/category/:name" element={<CategoryPage />} />
                    <Route path="/groups" element={<GroupsPage />} />
                    <Route path="/groups/:groupId" element={<GroupFilesPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/my-files" element={<Navigate to="/dashboard" replace />} />
                    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                        <Route path="/invite" element={<AcceptInvitePage />} />
                    </Route>

                </Route>
            </Routes>
        </Router>
    );
}

export default App;
