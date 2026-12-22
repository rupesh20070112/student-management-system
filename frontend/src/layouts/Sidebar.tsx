
import {
  FiGrid,
  FiUsers,
  FiCalendar,
  FiBookOpen,
  FiSettings,
  FiLogOut,
} from 'react-icons/fi';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

const menuItems = [
  { name: 'Dashboard', icon: FiGrid },
  { name: 'Students', icon: FiUsers },
  { name: 'Attendance', icon: FiCalendar },
  { name: 'Courses', icon: FiBookOpen },
];

function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="flex min-h-screen w-64 flex-col bg-slate-900 p-6 text-white">
      <h1 className="mb-10 text-2xl font-bold">
        Student<span className="text-violet-400">Hub</span>
      </h1>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.name;

          return (
            <button
              key={item.name}
              onClick={() => onNavigate(item.name)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
                isActive
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-slate-700 pt-5">
        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-slate-300 hover:bg-slate-800">
          <FiSettings size={20} />
          Settings
        </button>

        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-slate-300 hover:bg-slate-800">
          <FiLogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
