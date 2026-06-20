import React, { useState, useEffect, useCallback } from 'react';
import { 
  CheckSquare, 
  CircleDot, 
  CheckCircle, 
  Plus, 
  FolderSearch, 
  Loader2, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  Clock 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import authService from '../services/auth';
import StatCard from '../components/StatCard';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';

const Dashboard = () => {
  const user = authService.getCurrentUser();

  // Task lists states
  const [tasks, setTasks] = useState([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState('');

  // Filtering, Search, Sorting, and Pagination states
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);

  // Statistics state
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Real-time search debouncing (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 on new search
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [statusFilter, sortBy, limit]);

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const res = await api.get('/tasks/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    setIsLoadingTasks(true);
    setTaskError('');
    try {
      const res = await api.get('/tasks', {
        params: {
          status: statusFilter,
          search: debouncedSearch,
          sortBy,
          page,
          limit
        }
      });
      setTasks(res.data.tasks);
      setTotalTasks(res.data.total);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
      setTaskError('Failed to fetch tasks. Please try again.');
    } finally {
      setIsLoadingTasks(false);
    }
  }, [statusFilter, debouncedSearch, sortBy, page, limit]);

  // Trigger loading when query parameters change
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Initial stats fetch
  useEffect(() => {
    fetchStats();
  }, []);

  // Update status handler
  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/tasks/${id}`, { status: newStatus });
      // Update local state or trigger re-fetch
      fetchTasks();
      fetchStats();
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status. Please try again.');
    }
  };

  // Delete task handler
  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
      fetchStats();
    } catch (err) {
      console.error('Error deleting task:', err);
      alert('Failed to delete task. Please try again.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Hi, {user?.username || 'Guest'}
          </h1>
          <p className="mt-1.5 text-slate-500 dark:text-slate-400">
            Here's an overview of your current project tasks.
          </p>
        </div>
        <Link
          to="/add-task"
          className="flex items-center gap-1.5 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-500/10 hover:shadow-lg transition-all"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>New Task</span>
        </Link>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Tasks"
          value={isLoadingStats ? '...' : stats.total}
          icon={CheckSquare}
          colorClass="bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400"
        />
        <StatCard
          title="Pending Tasks"
          value={isLoadingStats ? '...' : stats.pending}
          icon={CircleDot}
          colorClass="bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400"
        />
        <StatCard
          title="In Progress"
          value={isLoadingStats ? '...' : stats.inProgress}
          icon={Clock}
          colorClass="bg-amber-50 dark:bg-amber-950/20 text-amber-650 dark:text-amber-400"
        />
        <StatCard
          title="Completed"
          value={isLoadingStats ? '...' : stats.completed}
          icon={CheckCircle}
          colorClass="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* Filters & Control bar */}
      <TaskFilters
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        limit={limit}
        setLimit={setLimit}
      />

      {/* Tasks List */}
      <div>
        {taskError && (
          <div className="flex items-start gap-2.5 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-900/50 rounded-2xl text-red-650 dark:text-red-400">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{taskError}</span>
          </div>
        )}

        {isLoadingTasks ? (
          // Loading Card Skeletons
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-6 bg-white dark:bg-slate-900 space-y-4 animate-pulse">
                <div className="flex justify-between items-center">
                  <div className="h-6 w-20 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
                  <div className="h-6 w-24 bg-slate-150 dark:bg-slate-800 rounded-lg"></div>
                </div>
                <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-5/6"></div>
                </div>
                <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-lg w-full pt-4"></div>
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          // Empty State
          <div className="flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-center space-y-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500">
              <FolderSearch className="w-12 h-12 stroke-[1.5]" />
            </div>
            <div className="max-w-sm space-y-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No tasks found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {search || statusFilter !== 'All' 
                  ? "We couldn't find any tasks matching your filters. Try adjusting them." 
                  : "You don't have any tasks yet. Create one to get started!"}
              </p>
            </div>
            {!(search || statusFilter !== 'All') && (
              <Link
                to="/add-task"
                className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-500/10 hover:shadow-lg transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Create your first task
              </Link>
            )}
          </div>
        ) : (
          // Task Grid
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && !isLoadingTasks && (
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6">
          <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Showing <span className="font-bold text-slate-700 dark:text-slate-200">{tasks.length}</span> of{' '}
            <span className="font-bold text-slate-700 dark:text-slate-200">{totalTasks}</span> tasks
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              title="Previous Page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-700 dark:text-slate-350 font-bold px-3">
              Page {page} of {totalPages}
            </div>
            <button
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              title="Next Page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
