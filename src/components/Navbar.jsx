import { NavLink } from 'react-router-dom';
import { FiHome, FiUpload, FiSettings, FiCalendar } from 'react-icons/fi';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
      isActive
        ? 'bg-purple-600 text-white'
        : 'text-gray-400 hover:text-white hover:bg-white/5'
    }`;

  return (
    <nav className="bg-[#1a1a1a] border-b border-gray-800 px-6 py-3 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          InstaAutomate
        </h1>
        <div className="flex gap-2">
          <NavLink to="/" className={linkClass}>
            <FiHome size={18} /> Dashboard
          </NavLink>
          <NavLink to="/upload" className={linkClass}>
            <FiUpload size={18} /> Upload
          </NavLink>
          <NavLink to="/schedules" className={linkClass}>
            <FiCalendar size={18} /> Schedules
          </NavLink>
          <NavLink to="/settings" className={linkClass}>
            <FiSettings size={18} /> Settings
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
