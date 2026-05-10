import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineHome,
  HiOutlinePlusCircle,
  HiOutlineClipboardDocumentList,
  HiOutlineUserCircle,
  HiOutlineArrowRightOnRectangle,
} from 'react-icons/hi2';

const navItems = [
  { to: '/employee', icon: HiOutlineHome, label: 'Dashboard', end: true },
  { to: '/employee/new-entry', icon: HiOutlinePlusCircle, label: 'New Entry' },
  { to: '/employee/my-entries', icon: HiOutlineClipboardDocumentList, label: 'My Entries' },
  { to: '/employee/profile', icon: HiOutlineUserCircle, label: 'Profile' },
];

export default function EmployeeLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="hidden w-60 flex-col bg-employee text-white md:flex">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 text-white font-bold text-sm">
            PP
          </div>
          <div>
            <h1 className="text-sm font-bold">PrintPro</h1>
            <p className="text-[10px] text-emerald-200">Employee Panel</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'text-emerald-100 hover:bg-white/10'
                    }`
                  }
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-white/20 p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm font-medium">
              {user?.name?.charAt(0) || 'E'}
            </div>
            <div>
              <p className="text-sm font-medium">{user?.name || 'Employee'}</p>
              <p className="text-[10px] text-emerald-200">Employee</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-emerald-100 hover:bg-white/10"
          >
            <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="flex h-14 items-center justify-between border-b border-border bg-employee px-4 text-white md:hidden">
          <span className="text-sm font-bold">PrintPro Employee</span>
          <button onClick={handleLogout} className="text-emerald-200 hover:text-white">
            <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
          </button>
        </header>

        {/* Mobile bottom nav */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>

        <nav className="flex border-t border-border bg-white md:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-2 text-[10px] ${
                  isActive ? 'text-employee' : 'text-text-secondary'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
