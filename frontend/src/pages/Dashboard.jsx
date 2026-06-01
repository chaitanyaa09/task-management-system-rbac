import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/apiService';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { 
  Plus, 
  Search, 
  Filter, 
  Users, 
  KanbanSquare, 
  AlertCircle, 
  RefreshCw,
  FolderOpen,
  Mail,
  Calendar,
  ShieldAlert
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'users' (admin only)
  
  // Filtering & searching states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Task loading & error states
  const [tasksLoading, setTasksLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [taskError, setTaskError] = useState('');
  const [userError, setUserError] = useState('');

  // Modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null); // Null for create, task object for edit

  const fetchTasks = async () => {
    setTasksLoading(true);
    setTaskError('');
    try {
      const data = await apiService.getTasks();
      if (data.success) {
        setTasks(data.data || []);
      } else {
        setTaskError('Failed to fetch tasks.');
      }
    } catch (err) {
      setTaskError(err.response?.data?.message || 'Error communicating with server.');
    } finally {
      setTasksLoading(false);
    }
  };

  const fetchUsers = async () => {
    if (user?.role !== 'admin') return;
    setUsersLoading(true);
    setUserError('');
    try {
      const data = await apiService.getAllUsers();
      if (data.success) {
        setUsersList(data.data || []);
      } else {
        setUserError('Failed to load user directory.');
      }
    } catch (err) {
      setUserError(err.response?.data?.message || 'Error fetching user directory.');
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  // Handle task creation or update
  const handleTaskSubmit = async (taskData) => {
    if (selectedTask) {
      // Edit mode
      const response = await apiService.updateTask(selectedTask._id, taskData);
      if (response.success) {
        setTasks(prev => prev.map(t => t._id === selectedTask._id ? response.data : t));
        fetchTasks(); // Refetch to populate correctly if populated values needed
      }
    } else {
      // Create mode
      const response = await apiService.createTask(taskData);
      if (response.success) {
        setTasks(prev => [response.data, ...prev]);
        fetchTasks(); // Refetch to format populated values
      }
    }
  };

  // Triggered when edit icon is clicked in a TaskCard
  const handleEditClick = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Triggered when delete icon is clicked in a TaskCard
  const handleDeleteClick = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const response = await apiService.deleteTask(taskId);
        if (response.success) {
          setTasks(prev => prev.filter(t => t._id !== taskId));
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete task.');
      }
    }
  };

  const openCreateModal = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  // Filter and search computation
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusCount = (status) => {
    if (status === 'all') return tasks.length;
    return tasks.filter(t => t.status === status).length;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 pb-12">
      <Navbar />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-6 mt-8 flex-grow">
        {/* Upper Dashboard Header info */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight">
              Workspace Overview
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Welcome, <span className="font-semibold text-slate-200">{user?.name}</span>. Here is the active status of your system.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            {user?.role === 'admin' && (
              <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition duration-200 cursor-pointer ${
                    activeTab === 'tasks'
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/10'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <KanbanSquare className="h-4 w-4" />
                  Tasks
                </button>
                <button
                  onClick={() => setActiveTab('users')}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition duration-200 cursor-pointer ${
                    activeTab === 'users'
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/10'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  Users Directory
                </button>
              </div>
            )}

            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-brand-500/15 hover:shadow-brand-500/20 hover:scale-[1.01] active:scale-[0.99] transition duration-200 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create Task</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Tasks Manager */}
        {activeTab === 'tasks' && (
          <>
            {/* Filters and search panel */}
            <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full glass-input pl-9 pr-4 py-2.5 rounded-xl text-xs"
                />
              </div>

              {/* Quick Status Filters */}
              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
                <Filter className="h-3.5 w-3.5 text-slate-500 shrink-0 hidden sm:inline" />
                {[
                  { value: 'all', label: 'All Tasks' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'in-progress', label: 'In Progress' },
                  { value: 'completed', label: 'Completed' }
                ].map((f) => {
                  const isActive = statusFilter === f.value;
                  const count = getStatusCount(f.value);
                  return (
                    <button
                      key={f.value}
                      onClick={() => setStatusFilter(f.value)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition duration-200 cursor-pointer shrink-0 ${
                        isActive
                          ? 'bg-slate-800 text-brand-400 border border-slate-700/80'
                          : 'bg-transparent text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {f.label}
                      <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] ${
                        isActive ? 'bg-brand-500/20 text-brand-400' : 'bg-slate-900 text-slate-500'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Error alerts */}
            {taskError && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl flex items-center gap-3 mb-6">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <div className="flex-grow text-sm font-medium">{taskError}</div>
                <button 
                  onClick={fetchTasks}
                  className="p-1.5 hover:bg-rose-500/20 rounded-lg transition"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Tasks Loading Spinner */}
            {tasksLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-sm text-slate-400">Syncing task database...</p>
              </div>
            ) : filteredTasks.length === 0 ? (
              /* Empty tasks display */
              <div className="glass-panel rounded-3xl py-20 px-6 border border-slate-800/80 flex flex-col items-center text-center max-w-xl mx-auto mt-8">
                <div className="h-16 w-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-5 border border-slate-800">
                  <FolderOpen className="h-8 w-8 text-slate-600" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-200">No Tasks Found</h3>
                <p className="text-sm text-slate-400 mt-2 max-w-sm">
                  {searchQuery || statusFilter !== 'all' 
                    ? "We couldn't find any tasks matching your filters. Try clearing search queries or changing status filters." 
                    : "Your dashboard is looking tidy. Get started by creating your very first task!"}
                </p>
                {(searchQuery || statusFilter !== 'all') ? (
                  <button
                    onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
                    className="mt-5 px-4.5 py-2 bg-slate-900 hover:bg-slate-800 text-xs font-semibold rounded-xl border border-slate-800 hover:border-slate-700 text-slate-300 transition cursor-pointer"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <button
                    onClick={openCreateModal}
                    className="mt-5 px-4.5 py-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-xs font-semibold rounded-xl text-white shadow-md shadow-brand-500/10 transition cursor-pointer"
                  >
                    Create Task
                  </button>
                )}
              </div>
            ) : (
              /* Tasks Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Tab 2: User Directory (Admin only) */}
        {activeTab === 'users' && user?.role === 'admin' && (
          <div className="glass-panel border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-800 bg-slate-900/30 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-white">Registered Users Directory</h3>
                <p className="text-xs text-slate-400 mt-0.5">List of all user accounts created in the system</p>
              </div>
              <span className="bg-brand-500/10 text-brand-400 text-xs font-semibold px-3 py-1 rounded-full border border-brand-500/20">
                {usersList.length} Total Users
              </span>
            </div>

            {/* Error user alerts */}
            {userError && (
              <div className="p-4 m-6 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl flex items-center justify-between">
                <span className="font-medium">{userError}</span>
                <button onClick={fetchUsers} className="p-1 hover:bg-rose-500/20 rounded">
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            )}

            {usersLoading ? (
              <div className="flex flex-col items-center py-16">
                <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-xs text-slate-400">Loading user registry...</p>
              </div>
            ) : (
              /* Table Layout */
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/10 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      <th className="px-6 py-4">User Details</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Role Badge</th>
                      <th className="px-6 py-4">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-sm">
                    {usersList.map((usr) => (
                      <tr key={usr._id} className="hover:bg-slate-900/20 transition">
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-200">{usr.name}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Mail className="h-3.5 w-3.5 text-slate-600" />
                            {usr.email}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full border ${
                            usr.role === 'admin' 
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                              : 'bg-brand-500/10 text-brand-400 border-brand-500/20'
                          }`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(usr.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Task Modal Integration */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleTaskSubmit}
        task={selectedTask}
      />
    </div>
  );
};

export default Dashboard;
