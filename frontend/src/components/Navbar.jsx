import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, CheckCircle, Shield, User as UserIcon } from 'lucide-react';

const Navbar = () => {
  const { user, logoutUser } = useAuth();

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-xl tracking-tight text-white bg-clip-text">
              Task<span className="text-brand-400">Flow</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-semibold tracking-wider text-slate-500 border border-slate-800 rounded px-1.5 py-0.5">
              v1.0.0
            </span>
          </div>
        </div>

        {/* User Info & Actions */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 border-r border-slate-800 pr-4">
              <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                <UserIcon className="h-4 w-4 text-slate-300" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-sm font-semibold text-slate-200">{user.name}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
              {/* Role Badge */}
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                  user.role === 'admin'
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    : 'bg-brand-500/10 text-brand-400 border-brand-500/20'
                }`}
              >
                {user.role === 'admin' && <Shield className="h-3 w-3" />}
                {user.role}
              </span>
            </div>

            {/* Logout button */}
            <button
              onClick={logoutUser}
              className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 px-3.5 py-2 rounded-xl transition duration-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
