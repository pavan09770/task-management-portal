import React, { useState } from 'react';
import { Calendar, Trash2, CheckCircle2, Circle, AlertCircle, Clock, Loader2 } from 'lucide-react';

const TaskCard = ({ task, onStatusChange, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusDetails = (status) => {
    switch (status) {
      case 'Completed':
        return {
          bg: 'bg-emerald-50 dark:bg-emerald-950/30',
          text: 'text-emerald-700 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-900/50',
          icon: CheckCircle2
        };
      case 'In Progress':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/30',
          text: 'text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-900/50',
          icon: Clock
        };
      default: // Pending
        return {
          bg: 'bg-sky-50 dark:bg-sky-950/30',
          text: 'text-sky-700 dark:text-sky-400 border-sky-200/60 dark:border-sky-900/50',
          icon: AlertCircle
        };
    }
  };

  const statusDetails = getStatusDetails(task.status);
  const StatusIcon = statusDetails.icon;

  const handleComplete = async () => {
    setIsUpdating(true);
    await onStatusChange(task.id, 'Completed');
    setIsUpdating(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setIsDeleting(true);
      await onDelete(task.id);
      setIsDeleting(false);
    }
  };

  const handleStatusToggle = async (e) => {
    const nextStatus = e.target.value;
    setIsUpdating(true);
    await onStatusChange(task.id, nextStatus);
    setIsUpdating(false);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
      {/* Top row: Status Badge & Select */}
      <div className="flex justify-between items-center mb-4">
        <span className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${statusDetails.bg} ${statusDetails.text}`}>
          <StatusIcon className="w-3.5 h-3.5" />
          {task.status}
        </span>
        
        {/* Status Dropdown Picker */}
        <select
          value={task.status}
          onChange={handleStatusToggle}
          disabled={isUpdating}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer disabled:opacity-50"
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* Title & Description */}
      <div className="flex-grow mb-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
          {task.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed whitespace-pre-line">
          {task.description}
        </p>
      </div>

      {/* Bottom row: Created Date & Actions */}
      <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(task.created_at)}
        </span>

        <div className="flex items-center gap-2">
          {task.status !== 'Completed' && (
            <button
              onClick={handleComplete}
              disabled={isUpdating}
              className="flex items-center gap-1 px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-950/40 text-brand-600 dark:text-brand-400 font-bold rounded-lg transition-colors disabled:opacity-50"
              title="Mark as Completed"
            >
              {isUpdating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>Complete</span>
            </button>
          )}

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-1.5 bg-slate-50 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-950/30 text-slate-400 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 rounded-lg transition-colors disabled:opacity-50"
            title="Delete Task"
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
