import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Plus, CheckSquare, User, LayoutDashboard } from 'lucide-react';
import authService from '../services/auth';
import DarkModeToggle from './DarkModeToggle';

const Navbar = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const isAuthenticated = authService.isAuthenticated();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl text-brand-600 dark:text-brand-400">
              <div className="p-1.5 bg-brand-100 dark:bg-brand-950/50 rounded-lg">
                <CheckSquare className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="font-extrabold tracking-tight">Taskly</span>
            </Link>
            
            {isAuthenticated && (
              <div className="hidden sm:flex items-center gap-4">
                <Link 
                  to="/" 
                  className="flex items-center gap-1.5 text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 font-medium text-sm transition-colors py-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link 
                  to="/add-task" 
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm shadow-brand-500/25 hover:shadow-lg hover:shadow-brand-500/30"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  Add Task
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <DarkModeToggle />
            
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm text-slate-700 dark:text-slate-300 max-w-[150px] truncate transition-colors duration-300">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold hidden md:inline">{user?.username}</span>
                </div>
                
                {/* Mobile Add Task shortcut */}
                <Link 
                  to="/add-task" 
                  className="sm:hidden p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
                  title="Add Task"
                >
                  <Plus className="w-5 h-5" />
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 text-slate-600 hover:text-red-600 dark:text-slate-300 dark:hover:text-red-400 font-semibold text-sm transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                  id="logout-button"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <div className="flex gap-1">
                <Link 
                  to="/login" 
                  className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 text-sm font-semibold transition-colors"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 text-sm font-semibold transition-all shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
