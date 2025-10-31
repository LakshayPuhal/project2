// client/src/pages/Dashboard.tsx
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../context/AuthContext';

interface Project {
  id: number;
  title: string;
  description?: string;
  createdAt: string;
  tasks: any[];
}

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const res = await api.get('/api/projects');
    setProjects(res.data);
  };

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/projects', { title, description: desc });
    setTitle('');
    setDesc('');
    fetchProjects();
  };

  const deleteProject = async (id: number) => {
    await api.delete(`/api/projects/${id}`);
    fetchProjects();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Project Manager</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <button onClick={logout} className="text-red-600 text-sm">Logout</button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        <form onSubmit={createProject} className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-lg font-semibold mb-4">Create New Project</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              placeholder="Title (3-100 chars)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-4 py-2 border rounded-lg"
              required
              minLength={3}
              maxLength={100}
            />
            <input
              placeholder="Description (optional)"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="px-4 py-2 border rounded-lg"
              maxLength={500}
            />
          </div>
          <button type="submit" className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">
            Create
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(p => (
            <div key={p.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition">
              <Link to={`/project/${p.id}`} className="block">
                <h3 className="text-lg font-semibold mb-2">{p.title}</h3>
                {p.description && <p className="text-gray-600 text-sm mb-3">{p.description}</p>}
                <p className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</p>
                <p className="text-sm mt-2">{p.tasks.length} tasks</p>
              </Link>
              <button
                onClick={() => deleteProject(p.id)}
                className="mt-4 text-red-600 text-sm hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}