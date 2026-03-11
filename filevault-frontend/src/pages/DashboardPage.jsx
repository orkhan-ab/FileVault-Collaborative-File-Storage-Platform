import DashboardContent from '../components/DashboardContent';
import RecentFilesPanel from '../components/RecentFilesPanel';
import UploadButton from '../components/UploadButton';

const DashboardPage = () => {
    return (
        <div className="flex gap-10">
            <div className="flex-1">
                <DashboardContent />
            </div>
            <aside className="hidden xl:block w-[500px]">
                <RecentFilesPanel />
            </aside>
            <UploadButton />
        </div>

    );
};

export default DashboardPage;
