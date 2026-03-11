import {
    HomeIcon, DocumentIcon, PhotoIcon, VideoCameraIcon,
    EllipsisHorizontalIcon, UserIcon, UsersIcon, ArchiveBoxIcon
} from '@heroicons/react/24/outline';
import { NavLink } from 'react-router-dom';
import Logo from "./Logo";

const base = "flex items-center gap-4 px-5 py-4 rounded-pill text-lg text-subink";
const active = "bg-brand text-white shadow-soft";
const inactive = "hover:bg-white border border-transparent hover:border-stroke";

const Sidebar = () => {
    return (
        <div className="h-screen w-64 bg-white border-r shadow-sm flex flex-col">
            <div className="p-7">
                <Logo size="text-4xl" />
            </div>

            <nav className="flex flex-col gap-4 px-4 mt-6">
                <SidebarItem to="/dashboard" label="Dashboard" icon={<HomeIcon className="h-6 w-6" />} end />
                <SidebarItem to="/category/Documents" label="Documents" icon={<DocumentIcon className="h-6 w-6" />} />
                <SidebarItem to="/category/Images" label="Images" icon={<PhotoIcon className="h-6 w-6" />} />
                <SidebarItem to="/category/Media" label="Media" icon={<VideoCameraIcon className="h-6 w-6" />} />
                <SidebarItem to="/category/Archives" label="Archives" icon={<ArchiveBoxIcon className="h-6 w-6" />} />
                <SidebarItem to="/category/Others" label="Others" icon={<EllipsisHorizontalIcon className="h-6 w-6" />} />
                <SidebarItem to="/profile" label="Profile" icon={<UserIcon className="h-6 w-6" />} />
                <SidebarItem to="/groups" label="Groups" icon={<UsersIcon className="h-6 w-6" />} />
            </nav>
        </div>
    );
};

const SidebarItem = ({ to, label, icon, end = false }) => (
    <NavLink
        to={to}
        end={end}
        className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
    >
        <span className="shrink-0">{icon}</span>
        <span className="truncate">{label}</span>
    </NavLink>
);

export default Sidebar;
