
import { useEffect, useState } from 'react';
import {
  FiCalendar,
  FiCheckCircle,
  FiXCircle,
  FiClock,
} from 'react-icons/fi';

import { apiFetch } from '../utils/api';

type AttendanceStatus = 'Present' | 'Absent' | 'Late';

interface Student {
  _id: string;
  name: string;
  email: string;
  course: string;
}

interface AttendanceRecord {
  _id: string;
  student: Student;
  date: string;
  status: AttendanceStatus;
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function Attendance() {
  const [students, setStudents] = useState<Student[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Load students and attendance for selected date
  useEffect(() => {
    async function loadAttendance() {
      try {
        setLoading(true);
        setError('');

        const [studentResponse, attendanceResponse] = await Promise.all([
          apiFetch('/students'),
          apiFetch(`/attendance?date=${selectedDate}`),
        ]);

        if (!studentResponse.ok || !attendanceResponse.ok) {
          throw new Error('Unable to load attendance data. Please login again if your session has expired.');
        }

        const studentData: Student[] = await studentResponse.json();
        const attendanceData: AttendanceRecord[] =
          await attendanceResponse.json();

        setStudents(studentData);
        setRecords(attendanceData);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load attendance'
        );
      } finally {
        setLoading(false);
      }
    }

    void loadAttendance();
  }, [selectedDate]);

  // Get attendance status for a student
  function getStatus(studentId: string): AttendanceStatus {
    const record = records.find(
      (item) => item.student?._id === studentId
    );

    return record?.status ?? 'Present';
  }

  // Save attendance in MongoDB
  async function updateAttendance(
    studentId: string,
    status: AttendanceStatus
  ) {
    try {
      setSavingId(studentId);
      setError('');

      const response = await apiFetch('/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          student: studentId,
          date: selectedDate,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save attendance');
      }

      // Update the displayed attendance record
      setRecords((previousRecords) => {
        const existingRecord = previousRecords.find(
          (record) => record.student?._id === studentId
        );

        if (existingRecord) {
          return previousRecords.map((record) =>
            record.student?._id === studentId
              ? data
              : record
          );
        }

        return [...previousRecords, data];
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save attendance'
      );
    } finally {
      setSavingId(null);
    }
  }

  const present = students.filter(
    (student) => getStatus(student._id) === 'Present'
  ).length;

  const absent = students.filter(
    (student) => getStatus(student._id) === 'Absent'
  ).length;

  const late = students.filter(
    (student) => getStatus(student._id) === 'Late'
  ).length;

  const statistics = [
    {
      title: 'Total Students',
      value: students.length,
      icon: FiCalendar,
      color: 'bg-violet-100 text-violet-600',
    },
    {
      title: 'Present',
      value: present,
      icon: FiCheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Absent',
      value: absent,
      icon: FiXCircle,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Late',
      value: late,
      icon: FiClock,
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  return (
    <div className="p-5 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Attendance
          </h1>
          <p className="mt-2 text-slate-500">
            Manage and update student attendance.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <FiCalendar className="text-violet-600" />
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="text-sm text-slate-700 outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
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
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-800">
            Student Attendance
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Change attendance status using the dropdown.
          </p>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading attendance...
          </p>
        ) : students.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No students available. Add students first.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="p-4">Student Name</th>
                  <th className="p-4">Course</th>
                  <th className="p-4">Attendance Status</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => {
                  const status = getStatus(student._id);

                  return (
                    <tr
                      key={student._id}
                      className="border-b border-slate-100 text-sm"
                    >
                      <td className="p-4 font-semibold text-slate-800">
                        {student.name}
                      </td>

                      <td className="p-4 text-slate-600">
                        {student.course}
                      </td>

                      <td className="p-4">
                        <select
                          value={status}
                          disabled={savingId === student._id}
                          onChange={(event) =>
                            updateAttendance(
                              student._id,
                              event.target.value as AttendanceStatus
                            )
                          }
                          className={`rounded-lg border px-3 py-2 text-sm font-semibold outline-none disabled:opacity-50 ${
                            status === 'Present'
                              ? 'border-green-200 bg-green-50 text-green-700'
                              : status === 'Absent'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-orange-200 bg-orange-50 text-orange-700'
                          }`}
                        >
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                        </select>

                        {savingId === student._id && (
                          <span className="ml-2 text-xs text-slate-400">
                            Saving...
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Attendance;
