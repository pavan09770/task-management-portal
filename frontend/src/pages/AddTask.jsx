import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckSquare, ArrowLeft, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import api from '../services/api';

const AddTask = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const tempErrors = {};
    if (!title.trim()) {
      tempErrors.title = 'Title is required';
    }
    if (!description.trim()) {
      tempErrors.description = 'Description is required';
    } else if (description.trim().length < 20) {
      tempErrors.description = 'Description must contain at least 20 characters';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');
    if (!validate()) return;

    setIsLoading(true);
    try {
      await api.post('/tasks', { title, description, status });
      setSuccessMessage('Task created successfully!');
      
      // Delay redirect slightly so user can read the success message
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else if (err.response && err.response.data && err.response.data.message) {
        setServerError(err.response.data.message);
      } else {
        setServerError('Failed to create task. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 animate-fade-in">
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 transition-colors mb-6 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Create New Task</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Add details about your project task to keep track of its status.
        </p>
      </div>

      {/* Main card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm transition-colors duration-300">
        
        {/* Messages */}
        {serverError && (
          <div className="mb-6 flex items-start gap-2.5 p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-900/50 rounded-xl text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}
        {successMessage && (
          <div className="mb-6 flex items-start gap-2.5 p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50 rounded-xl text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Build Login Page"
              className={`block w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border ${
                errors.title ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-brand-500/20 focus:border-brand-500'
              } rounded-xl text-sm placeholder-slate-400 text-slate-900 dark:text-white focus:outline-none focus:ring-2 transition-all`}
              disabled={isLoading || successMessage}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500 font-semibold">{errors.title}</p>
            )}
          </div>

          {/* Description Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed description of what needs to be done (minimum 20 characters)..."
              rows={5}
              className={`block w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border ${
                errors.description ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-200 dark:border-slate-700 focus:ring-brand-500/20 focus:border-brand-500'
              } rounded-xl text-sm placeholder-slate-400 text-slate-900 dark:text-white focus:outline-none focus:ring-2 transition-all`}
              disabled={isLoading || successMessage}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.description ? (
                <p className="text-xs text-red-500 font-semibold">{errors.description}</p>
              ) : (
                <p className="text-xs text-slate-400">Min 20 characters.</p>
              )}
              <span className={`text-xs font-semibold ${description.length >= 20 ? 'text-emerald-500' : 'text-slate-400'}`}>
                {description.length} characters
              </span>
            </div>
          </div>

          {/* Status Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Initial Status
            </label>
            <div className="flex gap-4">
              <label className={`flex-1 flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
                status === 'Pending' 
                  ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400' 
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
              }`}>
                <span className="text-sm font-semibold">Pending</span>
                <input
                  type="radio"
                  name="status"
                  value="Pending"
                  checked={status === 'Pending'}
                  onChange={() => setStatus('Pending')}
                  className="accent-brand-600 h-4 w-4"
                  disabled={isLoading || successMessage}
                />
              </label>
              <label className={`flex-1 flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all ${
                status === 'In Progress' 
                  ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400' 
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
              }`}>
                <span className="text-sm font-semibold">In Progress</span>
                <input
                  type="radio"
                  name="status"
                  value="In Progress"
                  checked={status === 'In Progress'}
                  onChange={() => setStatus('In Progress')}
                  className="accent-brand-600 h-4 w-4"
                  disabled={isLoading || successMessage}
                />
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold transition-all"
              disabled={isLoading || successMessage}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || successMessage}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-500/10 hover:shadow-lg hover:shadow-brand-500/25 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Task</span>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AddTask;
