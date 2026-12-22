
import { useEffect, useState, type FormEvent } from 'react';
import {
  FiBookOpen,
  FiUsers,
  FiClock,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
} from 'react-icons/fi';

import { apiFetch } from '../utils/api';

interface Course {
  _id: string;
  name: string;
  code: string;
  instructor: string;
  duration: string;
  students: number;
}

const API_URL = '/courses';

function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [duration, setDuration] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function fetchCourses() {
    try {
      setLoading(true);
      setError('');

      const response = await apiFetch(API_URL);

      if (!response.ok) {
        throw new Error('Failed to fetch courses');
      }

      const data: Course[] = await response.json();
      setCourses(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchCourses();
  }, []);

  const totalStudents = courses.reduce(
    (total, course) => total + course.students,
    0
  );

  function openAddForm() {
    setEditingId(null);
    setName('');
    setCode('');
    setInstructor('');
    setDuration('');
    setShowForm(true);
    setError('');
  }

  function handleEdit(course: Course) {
    setEditingId(course._id);
    setName(course.name);
    setCode(course.code);
    setInstructor(course.instructor);
    setDuration(course.duration);
    setShowForm(true);
    setError('');
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setCode('');
    setInstructor('');
    setDuration('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      const courseData = {
        name,
        code,
        instructor,
        duration,
        students: editingId
          ? courses.find((course) => course._id === editingId)?.students ?? 0
          : 0,
      };

      const response = await apiFetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(courseData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save course');
      }

      await fetchCourses();
      closeForm();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save course'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this course?'
    );

    if (!confirmed) return;

    try {
      setError('');

      const response = await apiFetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete course');
      }

      await fetchCourses();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to delete course'
      );
    }
  }

  return (
    <div className="p-5 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Courses
          </h1>
          <p className="mt-2 text-slate-500">
            Manage courses offered by your institution.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
        >
          <FiPlus size={20} />
          Add Course
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {showForm && (
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              {editingId ? 'Edit Course' : 'Add New Course'}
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
            className="grid gap-4 md:grid-cols-2"
          >
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Course name"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500"
            />

            <input
              required
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Course code (e.g. CS101)"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500"
            />

            <input
              required
              value={instructor}
              onChange={(event) => setInstructor(event.target.value)}
              placeholder="Instructor name"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500"
            />

            <input
              required
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              placeholder="Duration (e.g. 6 Months)"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700 disabled:opacity-50 md:col-span-2"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Course'
                  : 'Save Course'}
            </button>
          </form>
        </div>
      )}

      <div className="mb-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Courses</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-800">
                {courses.length}
              </h2>
            </div>
            <div className="rounded-xl bg-violet-100 p-4 text-violet-600">
              <FiBookOpen size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Students Enrolled
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-800">
                {totalStudents}
              </h2>
            </div>
            <div className="rounded-xl bg-green-100 p-4 text-green-600">
              <FiUsers size={25} />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500">
          Loading courses...
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
                  <FiBookOpen size={24} />
                </div>

                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {course.code}
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-800">
                {course.name}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Instructor: {course.instructor}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <FiClock />
                  {course.duration}
                </div>

                <div className="flex items-center gap-2 text-sm font-semibold text-violet-600">
                  <FiUsers />
                  {course.students} Students
                </div>
              </div>

              <div className="mt-5 flex gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => handleEdit(course)}
                  className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-100"
                >
                  <FiEdit2 size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(course._id)}
                  className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  <FiTrash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))}

          {courses.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 md:col-span-2 xl:col-span-3">
              No courses available. Click Add Course to create one.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Courses;
