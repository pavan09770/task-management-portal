import React from 'react';

const StatCard = ({ title, value, icon: Icon, colorClass }) => {
  return (
    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase">{title}</p>
        <p className="text-3.5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none pt-1">
          {value}
        </p>
      </div>
      <div className={`p-3.5 rounded-xl ${colorClass} transition-colors duration-300`}>
        <Icon className="w-6 h-6 stroke-[2]" />
      </div>
    </div>
  );
};

export default StatCard;
