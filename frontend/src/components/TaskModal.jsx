import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, onSubmit, task = null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'pending');
    } else {
      setTitle('');
      setDescription('');
      setStatus('pending');
    }
    setError('');
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onSubmit({ title: title.trim(), description: description.trim(), status });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please check your fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm cursor-pointer"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-lg mx-4 glass-panel rounded-3xl shadow-2xl border border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-white">
            {task ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl">
              {error}
            </div>
          )}

          {/* Title input */}
          <div className="mb-4">
            <label htmlFor="modal-title" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="modal-title"
              type="text"
              placeholder="e.g. Design Dashboard Prototypes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full glass-input px-4 py-3 rounded-xl text-sm"
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          {/* Description input */}
          <div className="mb-4">
            <label htmlFor="modal-description" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              id="modal-description"
              placeholder="Provide a detailed description of the deliverables..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full glass-input px-4 py-3 rounded-xl text-sm min-h-[100px] resize-y"
              disabled={isSubmitting}
            />
          </div>

          {/* Status radio tags */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Status
            </label>
            <div className="grid grid-cols-3 gap-3">
              {['pending', 'in-progress', 'completed'].map((s) => {
                const isSelected = status === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold capitalize transition duration-200 cursor-pointer ${
                      isSelected
                        ? s === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : s === 'in-progress'
                          ? 'bg-brand-500/10 text-brand-400 border-brand-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-slate-900/40 text-slate-400 border-slate-800/80 hover:bg-slate-900/80 hover:border-slate-700'
                    }`}
                    disabled={isSubmitting}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" />}
                    {s.replace('-', ' ')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 text-slate-300 text-sm font-semibold rounded-xl transition cursor-pointer"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-brand-500/10 transition flex items-center gap-2 cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <span>{task ? 'Update Task' : 'Create Task'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
