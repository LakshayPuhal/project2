// client/src/pages/ProjectDetail.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { format, isPast, isToday, addDays } from 'date-fns';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';

interface Task {
  id: number;
  title: string;
  dueDate?: string;
  isCompleted: boolean;
}

interface ScheduleResult {
  recommendedOrder: string[];
  conflicts?: string[];
  timeline?: { task: string; start: string; end: string }[];
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [scheduleResult, setScheduleResult] = useState<ScheduleResult | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const fetchProject = useCallback(async () => {
    try {
      const res = await api.get(`/api/projects/${id}`);
      setProject(res.data);
      setTasks(res.data.tasks || []);
    } catch (err) {
      toast.error('Failed to load project');
      navigate('/dashboard');
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      await api.post(`/api/projects/${id}/tasks`, {
        title: newTask.trim(),
        dueDate: dueDate || null,
      });
      setNewTask('');
      setDueDate('');
      toast.success('Task added!');
      fetchProject();
    } catch (err) {
      toast.error('Failed to add task');
    }
  };

  const toggleTask = async (taskId: number, completed: boolean) => {
    try {
      await api.put(`/api/tasks/${taskId}`, { isCompleted: !completed });
      toast.success(completed ? 'Task reopened' : 'Task completed!');
      fetchProject();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const deleteTask = async (taskId: number) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/api/tasks/${taskId}`);
      toast.success('Task deleted');
      fetchProject();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const runScheduler = async () => {
    setIsScheduling(true);
    try {
      const input = {
        tasks: tasks
          .filter(t => !t.isCompleted)
          .map(t => ({
            title: t.title,
            estimatedHours: 4 + Math.random() * 8,
            dueDate: t.dueDate || null,
            dependencies: [],
          })),
      };

      const res = await api.post(`/api/v1/projects/${id}/schedule`, input);
      setScheduleResult(res.data);
      toast.success('Schedule generated!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Scheduling failed');
    } finally {
      setIsScheduling(false);
    }
  };

  if (!project) {
    return <LoadingSkeleton />;
  }

  const pendingTasks = tasks.filter(t => !t.isCompleted);
  const completedTasks = tasks.filter(t => t.isCompleted);

  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        {/* Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10"
        >
          <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>
            <button
              onClick={logout}
              className="text-red-600 hover:text-red-700 text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </motion.header>

        <main className="max-w-5xl mx-auto p-6 space-y-8">
          {/* Project Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/20"
          >
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {project.title}
            </h1>
            {project.description && (
              <p className="mt-3 text-gray-600 text-lg leading-relaxed">{project.description}</p>
            )}
            <div className="mt-6 flex gap-6 text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Created {format(new Date(project.createdAt), 'MMM d, yyyy')}
              </span>
              <span className="flex items-center gap-2 text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                {tasks.length} Tasks ({completedTasks.length} done)
              </span>
            </div>
          </motion.div>

          {/* Add Task Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={addTask}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                className="flex-1 px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-lg"
                required
                autoFocus
              />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              <button
                type="submit"
                className="sm:w-auto px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transform transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Task
              </button>
            </div>
          </motion.form>

          {/* Tasks List */}
          <div className="space-y-6">
            <AnimatePresence>
              {pendingTasks.length > 0 ? (
                pendingTasks.map((task, idx) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={idx}
                    onToggle={toggleTask}
                    onDelete={deleteTask}
                  />
                ))
              ) : (
                <EmptyState message="No pending tasks. Add one above!" />
              )}
            </AnimatePresence>

            {completedTasks.length > 0 && (
              <div className="mt-10">
                <h3 className="text-lg font-semibold text-gray-600 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Completed ({completedTasks.length})
                </h3>
                <div className="space-y-3">
                  {completedTasks.map((task, idx) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      index={idx}
                      onToggle={toggleTask}
                      onDelete={deleteTask}
                      completed
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Smart Scheduler */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-1 shadow-2xl"
          >
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  AI Smart Scheduler
                </h2>
                <button
                  onClick={runScheduler}
                  disabled={isScheduling || pendingTasks.length === 0}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transform transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isScheduling ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeWidth={2} d="M9 12l2 2 4-4m5 4a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Generate Schedule
                    </>
                  )}
                </button>
              </div>

              <AnimatePresence>
                {scheduleResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200"
                  >
                    <h3 className="font-bold text-green-800 mb-4">Recommended Order:</h3>
                    <ol className="space-y-3">
                      {scheduleResult.recommendedOrder.map((title, i) => (
                        <motion.li
                          key={title}
                          initial={{ x: -20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-center gap-3 text-green-700"
                        >
                          <span className="flex items-center justify-center w-8 h-8 bg-green-600 text-white rounded-full text-sm font-bold">
                            {i + 1}
                          </span>
                          {title}
                        </motion.li>
                      ))}
                    </ol>

                   {scheduleResult.conflicts?.length ? (
  <motion.p
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="mt-4 text-red-600 font-medium"
  >
    Conflicts: {scheduleResult.conflicts.join(', ')}
  </motion.p>
) : null}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </main>
      </div>
    </>
  );
}

// Reusable Task Card
function TaskCard({
  task,
  index,
  onToggle,
  onDelete,
  completed = false,
}: {
  task: Task;
  index: number;
  onToggle: (id: number, completed: boolean) => void;
  onDelete: (id: number) => void;
  completed?: boolean;
}) {
  const isOverdue = task.dueDate && !completed && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ delay: index * 0.05 }}
      className={`group bg-white/80 backdrop-blur-sm rounded-xl p-5 shadow-md hover:shadow-xl transition-all duration-300 border ${
        completed ? 'border-gray-200 opacity-75' : 'border-white/30'
      }`}
    >
      <div className="flex items-start gap-4">
        <input
          type="checkbox"
          checked={completed}
          onChange={() => onToggle(task.id, task.isCompleted)}
          className="w-6 h-6 mt-1 text-blue-600 rounded focus:ring-blue-500 cursor-pointer transition"
        />
        <div className="flex-1">
          <h4
            className={`font-medium text-lg transition-all ${
              completed ? 'line-through text-gray-500' : 'text-gray-900'
            }`}
          >
            {task.title}
          </h4>
          {task.dueDate && (
            <p
              className={`text-sm mt-1 flex items-center gap-1 ${
                isOverdue
                  ? 'text-red-600 font-medium'
                  : completed
                  ? 'text-gray-500'
                  : 'text-blue-600'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {format(new Date(task.dueDate), 'MMM d, yyyy')}
              {isOverdue && ' (Overdue)'}
            </p>
          )}
        </div>
        <button
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-600 transition text-sm font-medium"
        >
          Delete
        </button>
      </div>
    </motion.div>
  );
}

// Loading Skeleton
function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="h-10 bg-gray-200 rounded-xl w-48"></div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-md">
              <div className="flex gap-4">
                <div className="w-6 h-6 bg-gray-300 rounded"></div>
                <div className="flex-1 space-y-3">
                  <div className="h-5 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Empty State
function EmptyState({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-16"
    >
      <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-6">
        <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      </div>
      <p className="text-xl text-gray-600 font-medium">{message}</p>
    </motion.div>
  );
}