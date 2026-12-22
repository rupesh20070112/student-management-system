
import { useEffect, useState, type FormEvent } from 'react';
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
} from 'react-icons/fi';

import { apiFetch } from '../utils/api';

interface Student {
  _id: string;
  name: string;
  email: string;
  course: string;
  status: 'Active' | 'Inactive';
}

const API_URL = '/students';

function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function fetchStudents() {
    try {
      setLoading(true);
      setError('');

      const response = await apiFetch(API_URL);

      if (!response.ok) {
        throw new Error('Failed to fetch students');
      }

      const data: Student[] = await response.json();
      setStudents(data);
    } catch {
      setError('Unable to load students. Please check your login and backend server.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.email} ${student.course}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  function openAddForm() {
    setEditingId(null);
    setName('');
    setEmail('');
    setCourse('');
    setShowForm(true);
  }

  function handleEditStudent(student: Student) {
    setEditingId(student._id);
    setName(student.name);
    setEmail(student.email);
    setCourse(student.course);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setEmail('');
    setCourse('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      const studentData = { name, email, course };

      const response = await apiFetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(studentData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save student');
      }

      closeForm();
      await fetchStudents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteStudent(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this student?'
    );

    if (!confirmed) return;

    try {
      setError('');

      const response = await apiFetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete student');
      }

      await fetchStudents();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong'
      );
    }
  }

  return (
    <div className="p-5 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Students
          </h1>
          <p className="mt-2 text-slate-500">
            Manage all registered students.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
        >
          <FiPlus size={20} />
          Add Student
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              {editingId ? 'Edit Student' : 'Add New Student'}
            </h2>

            <button
              type="button"
              onClick={closeForm}
              aria-label="Close form"
              className="text-slate-500 hover:text-red-500"
            >
              <FiX size={22} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 md:grid-cols-3"
          >
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Student name"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500"
            />

            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email address"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500"
            />

            <input
              required
              value={course}
              onChange={(event) => setCourse(event.target.value)}
              placeholder="Course"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Student'
                  : 'Save Student'}
            </button>
          </form>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-slate-100 px-4 py-3">
          <FiSearch className="text-slate-400" />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by name, email or course..."
            className="w-full bg-transparent outline-none"
          />
        </div>

        <p className="mb-4 text-sm text-slate-500">
          Showing {filteredStudents.length} of {students.length} students
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-slate-500">
                <th className="p-4">Student</th>
                <th className="p-4">Email</th>
                <th className="p-4">Course</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Loading students...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredStudents.map((student) => (
                    <tr
                      key={student._id}
                      className="border-b border-slate-100 text-sm"
                    >
                      <td className="p-4 font-semibold text-slate-800">
                        {student.name}
                      </td>

                      <td className="p-4 text-slate-500">
                        {student.email}
                      </td>

                      <td className="p-4 text-slate-600">
                        {student.course}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            student.status === 'Active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => handleEditStudent(student)}
                            aria-label={`Edit ${student.name}`}
                            title="Edit student"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <FiEdit2 size={18} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(student._id)}
                            aria-label={`Delete ${student.name}`}
                            title="Delete student"
                            className="text-red-500 hover:text-red-700"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredStudents.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-8 text-center text-slate-500"
                      >
                        No students found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Students;
