import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { Outlet } from 'react-router-dom';

const AppLayout = () => {
    return (
        <div className="flex">
            <Sidebar />
            <div className="flex-1 flex flex-col min-h-screen bg-surface">
                <TopBar />
                <main className="flex-1 p-10">
                    <Outlet />
                </main>
            </div>

        </div>
    );
};

export default AppLayout;
