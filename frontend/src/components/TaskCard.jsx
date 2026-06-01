import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, User, Edit2, Trash2, Clock, CheckCircle2, Play } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const { user } = useAuth();

  const getStatusDetails = (status) => {
    switch (status) {
      case 'completed':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          icon: <CheckCircle2 className="h-4 w-4" />,
          label: 'Completed',
          accent: 'border-l-emerald-500',
        };
      case 'in-progress':
        return {
          bg: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
          icon: <Play className="h-4 w-4 fill-brand-400/20" />,
          label: 'In Progress',
          accent: 'border-l-brand-500',
        };
      default:
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          icon: <Clock className="h-4 w-4" />,
          label: 'Pending',
          accent: 'border-l-amber-500',
        };
    }
  };

  const statusStyle = getStatusDetails(task.status);
  
  // Safe helper to extract creator ID
  const creatorId = task.createdBy?._id || task.createdBy;
  const creatorName = task.createdBy?.name || 'Unknown User';
  const isOwner = user && (creatorId === user.id || creatorId === user._id);
  const isAdmin = user && user.role === 'admin';
  const canModify = isOwner || isAdmin;

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className={`glass-card p-5 rounded-2xl flex flex-col justify-between border-l-4 ${statusStyle.accent} relative overflow-hidden`}>
      {/* Upper Section */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${statusStyle.bg}`}>
            {statusStyle.icon}
            {statusStyle.label}
          </span>

          {/* Conditional Action Buttons */}
          {canModify && (
            <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => onEdit(task)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition cursor-pointer"
                title="Edit Task"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete(task._id)}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition cursor-pointer"
                title="Delete Task"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <h3 className="font-display font-bold text-lg text-slate-100 mb-2 tracking-tight line-clamp-2">
          {task.title}
        </h3>
        <p className="text-sm text-slate-400 mb-5 leading-relaxed line-clamp-3">
          {task.description || <span className="italic text-slate-600">No description provided</span>}
        </p>
      </div>

      {/* Footer Section */}
      <div className="border-t border-slate-800/80 pt-4 mt-auto flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-medium truncate max-w-[130px]" title={creatorName}>
              {isOwner ? 'Me' : creatorName}
              {isAdmin && !isOwner && <span className="ml-1 text-[10px] text-brand-400 font-semibold">(User)</span>}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            <span>{formatDate(task.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
