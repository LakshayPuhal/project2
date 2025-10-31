// client/src/pages/ProjectDetail.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';

interface Task {
  id: number;
  title: string;
  dueDate?: string;
  isCompleted: boolean;
}

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [scheduleResult, setScheduleResult] = useState<any>(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    const res = await api.get(`/api/projects/${id}`);
    setProject(res.data);
    setTasks(res.data.tasks);
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/projects/${id}/tasks`, { title: newTask, dueDate: dueDate || null });
    setNewTask('');
    setDueDate('');
    fetchProject();
  };

  const toggleTask = async (taskId: number, completed: boolean) => {
    await api.put(`/api/tasks/${taskId}`, { isCompleted: !completed });
    fetchProject();
  };

  const deleteTask = async (taskId: number) => {
    await api.delete(`/api/tasks/${taskId}`);
    fetchProject();
  };

  const runScheduler = async () => {
    const input = {
      tasks: tasks.map(t => ({
        title: t.title,
        estimatedHours: 8,
        dueDate: t.dueDate || null,
        dependencies: []
      }))
    };
    const res = await api.post(`/api/v1/projects/${id}/schedule`, input);
    setScheduleResult(res.data);
  };

  if (!project) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm p-4 flex justify-between">
        <button onClick={() => navigate('/dashboard')} className="text-blue-600">Back</button>
        <button onClick={logout} className="text-red-600">Logout</button>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
        {project.description && <p className="text-gray-600 mb-6">{project.description}</p>}

        <form onSubmit={addTask} className="bg-white p-4 rounded-lg shadow mb-6 flex gap-2">
          <input
            placeholder="New task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="flex-1 px-3 py-2 border rounded"
            required
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-3 py-2 border rounded"
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Add
          </button>
        </form>

        <div className="space-y-3 mb-8">
          {tasks.map(task => (
            <div key={task.id} className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => toggleTask(task.id, task.isCompleted)}
                  className="w-5 h-5"
                />
                <span className={task.isCompleted ? 'line-through text-gray-500' : ''}>
                  {task.title}
                </span>
                {task.dueDate && <span className="text-sm text-gray-500">Due: {task.dueDate}</span>}
              </div>
              <button onClick={() => deleteTask(task.id)} className="text-red-600 text-sm">
                Delete
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <button
            onClick={runScheduler}
            className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700"
          >
            Smart Schedule Tasks
          </button>

          {scheduleResult && (
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold mb-2">Recommended Order:</h3>
              <ol className="list-decimal list-inside space-y-1">
                {scheduleResult.recommendedOrder.map((t: string) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
              {scheduleResult.conflicts?.length > 0 && (
                <p className="text-red-600 mt-3">Conflicts: {scheduleResult.conflicts.join(', ')}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}