
import { useState } from 'react';

import Sidebar from './layouts/Sidebar';
import Navbar from './layouts/Navbar';

import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Attendance from './pages/Attendance';
import Courses from './pages/Courses';
import Login from './pages/Login';

interface Admin {
  id: string;
  name: string;
  email: string;
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard');

  const [token, setToken] = useState(
    () => localStorage.getItem('adminToken')
  );

  const [admin, setAdmin] = useState<Admin | null>(() => {
    const savedAdmin = localStorage.getItem('adminDetails');

    return savedAdmin ? JSON.parse(savedAdmin) : null;
  });

  const handleLogin = (newToken: string, adminData: Admin) => {
    localStorage.setItem('adminToken', newToken);
    localStorage.setItem('adminDetails', JSON.stringify(adminData));

    setToken(newToken);
    setAdmin(adminData);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminDetails');

    setToken(null);
    setAdmin(null);
  };

  if (!token || !admin) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <div className="min-w-0 flex-1">
        <Navbar activePage={activePage} />

        <div className="flex items-center justify-end gap-3 border-b bg-white px-6 py-3">
          <span className="text-sm text-slate-600">
            Welcome, {admin.name}
          </span>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
          >
            Logout
          </button>
        </div>

        <main>
          {activePage === 'Dashboard' && <Dashboard />}
          {activePage === 'Students' && <Students />}
          {activePage === 'Attendance' && <Attendance />}
          {activePage === 'Courses' && <Courses />}
        </main>
      </div>
    </div>
  );
}

export default App;
