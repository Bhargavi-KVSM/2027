import React, { useEffect, useState } from 'react';
import type { Category, Task, TaskPriority } from '../../types';
import { Modal } from '../ui/Modal';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    description: string;
    categoryId: string;
    priority: TaskPriority;
    plannedMinutes: number;
    isRestDayTask: boolean;
  }) => Promise<void>;
  categories: Category[];
  editingTask: Task | null;
  defaultCategoryId?: string;
}

export function TaskModal({
  open,
  onClose,
  onSave,
  categories,
  editingTask,
  defaultCategoryId,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId ?? 'ssc_cgl');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [plannedMinutes, setPlannedMinutes] = useState('30');
  const [isRestDayTask, setIsRestDayTask] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setCategoryId(editingTask.categoryId);
      setPriority(editingTask.priority);
      setPlannedMinutes(String(editingTask.plannedMinutes || 0));
      setIsRestDayTask(Boolean(editingTask.isRestDayTask));
    } else {
      setTitle('');
      setDescription('');
      setCategoryId(defaultCategoryId ?? categories[0]?.id ?? 'ssc_cgl');
      setPriority('medium');
      setPlannedMinutes('30');
      setIsRestDayTask(false);
    }
    setError('');
  }, [open, editingTask, defaultCategoryId, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      return;
    }
    const mins = Number(plannedMinutes);
    if (!Number.isFinite(mins) || mins < 0 || mins > 1440) {
      setError('Planned duration must be between 0 and 1440 minutes.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: editingTask?.id,
        title: trimmed,
        description: description.trim(),
        categoryId,
        priority,
        plannedMinutes: Math.round(mins),
        isRestDayTask,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTask ? 'Edit Task' : 'New Task'}
      subtitle="Add a meaningful, manageable step for today."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">
            Task Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., SSC CGL Quantitative Aptitude"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] placeholder:text-[#6E5D5D]/60 focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">
            Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {categories.map((cat) => {
              const selected = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition flex items-center gap-2 ${
                    selected
                      ? 'border-[#3B2F2F]/30 shadow-warm'
                      : 'border-[#E8DEC8] bg-[#FAF6F0] hover:bg-[#F3ECE1]'
                  }`}
                  style={selected ? { backgroundColor: cat.softBg, color: cat.color } : undefined}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="truncate">{cat.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">
              Planned (minutes)
            </label>
            <input
              type="number"
              min={0}
              max={1440}
              value={plannedMinutes}
              onChange={(e) => setPlannedMinutes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">
            Notes / Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Chapters, target questions, or a gentle reminder..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] placeholder:text-[#6E5D5D]/60 focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40 resize-none"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-[#6E5D5D] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isRestDayTask}
            onChange={(e) => setIsRestDayTask(e.target.checked)}
            className="w-4 h-4 rounded accent-[#6F8F72]"
          />
          <span>Gentle / rest-day friendly task</span>
        </label>

        {error && (
          <p className="text-xs text-[#A64032] bg-[#A64032]/10 px-3 py-2 rounded-xl">{error}</p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[#F3ECE1] text-[#3B2F2F] hover:bg-[#E8DEC8] transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
