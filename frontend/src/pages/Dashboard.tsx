
import { useEffect, useState } from 'react';
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiBookOpen,
} from 'react-icons/fi';
import { motion } from 'framer-motion';

import { apiFetch } from '../utils/api';

interface Student {
  _id: string;
  name: string;
  email: string;
  course: string;
  status: 'Active' | 'Inactive';
}

interface Course {
  _id: string;
  name: string;
  code: string;
  instructor: string;
  duration: string;
  students: number;
}

function Dashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        setError('');

        // Fetch students and courses with JWT authentication
        const [studentResponse, courseResponse] = await Promise.all([
          apiFetch('/students'),
          apiFetch('/courses'),
        ]);

        if (!studentResponse.ok || !courseResponse.ok) {
          throw new Error('Unable to fetch dashboard data. Please check your login session.');
        }

        const studentData: Student[] = await studentResponse.json();
        const courseData: Course[] = await courseResponse.json();

        setStudents(studentData);
        setCourses(courseData);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load dashboard data.'
        );
      } finally {
        setLoading(false);
      }
    }

    void loadDashboardData();
  }, []);

  const activeStudents = students.filter(
    (student) => student.status === 'Active'
  ).length;

  const inactiveStudents = students.filter(
    (student) => student.status === 'Inactive'
  ).length;

  const statistics = [
    {
      title: 'Total Students',
      value: students.length,
      icon: FiUsers,
      color: 'bg-violet-100 text-violet-600',
    },
    {
      title: 'Active Students',
      value: activeStudents,
      icon: FiUserCheck,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Inactive Students',
      value: inactiveStudents,
      icon: FiUserX,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Total Courses',
      value: courses.length,
      icon: FiBookOpen,
      color: 'bg-blue-100 text-blue-600',
    },
  ];

  return (
    <div className="p-5 sm:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Dashboard Overview
        </h1>

        <p className="mt-2 text-slate-500">
          Here's what's happening in your institution today.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-slate-800">
                    {loading ? '...' : item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-4 ${item.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800">
          Welcome to StudentHub
        </h2>

        <p className="mt-2 text-slate-500">
          Manage student information, monitor attendance and organize courses
          from one place.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;
