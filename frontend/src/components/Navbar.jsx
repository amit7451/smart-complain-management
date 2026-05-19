import { Menu, Sun, Moon, Bell } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLocation } from 'react-router-dom';

const pageTitles = {
    '/dashboard': 'Dashboard',
    '/complaints': 'Complaints',
    '/complaints/new': 'New Complaint',
    '/analytics': 'Analytics',
    '/ai-analysis': 'AI Analysis',
};

const Navbar = ({ onMenuClick }) => {
    const { isDark, toggleTheme } = useTheme();
    const location = useLocation();

    const title = Object.entries(pageTitles).find(([path]) =>
        location.pathname === path || location.pathname.startsWith(path + '/')
    )?.[1] || 'Smart Complaints';

    return (
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800 px-4 lg:px-8 py-4 flex items-center gap-4">
            <button
                onClick={onMenuClick}
                className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
                <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>

            <h1 className="text-xl font-bold text-gray-900 dark:text-white flex-1">{title}</h1>

            <div className="flex items-center gap-2">
                <button
                    onClick={toggleTheme}
                    className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    title="Toggle theme"
                >
                    {isDark ? (
                        <Sun className="w-5 h-5 text-yellow-400" />
                    ) : (
                        <Moon className="w-5 h-5 text-gray-600" />
                    )}
                </button>
                <button className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative">
                    <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                </button>
            </div>
        </header>
    );
};

export default Navbar;