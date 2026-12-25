import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Check, Layers, ArrowLeft } from 'lucide-react';
import type { Category, TaskPriority, TaskTemplate, TemplateTaskItem } from '../../types';
import { Modal } from '../ui/Modal';
import { formatDuration, generateId } from '../../utils/dateUtils';

interface TemplateManagerModalProps {
  open: boolean;
  onClose: () => void;
  templates: TaskTemplate[];
  categories: Category[];
  selectedDate: string;
  onApplyTemplate: (template: TaskTemplate) => Promise<void>;
  onSaveTemplate: (template: TaskTemplate) => Promise<void>;
  onDeleteTemplate: (templateId: string) => Promise<void>;
}

export function TemplateManagerModal({
  open,
  onClose,
  templates,
  categories,
  selectedDate,
  onApplyTemplate,
  onSaveTemplate,
  onDeleteTemplate,
}: TemplateManagerModalProps) {
  const [editing, setEditing] = useState<TaskTemplate | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<TemplateTaskItem[]>([]);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemCategory, setNewItemCategory] = useState(categories[0]?.id ?? 'ssc_cgl');
  const [newItemMinutes, setNewItemMinutes] = useState('30');
  const [newItemPriority, setNewItemPriority] = useState<TaskPriority>('medium');
  const [error, setError] = useState('');

  const openEditor = (tpl: TaskTemplate | null) => {
    if (tpl) {
      setEditing(tpl);
      setName(tpl.name);
      setDescription(tpl.description);
      setItems(tpl.items.map((i) => ({ ...i })));
    } else {
      const now = new Date().toISOString();
      setEditing({
        id: generateId('tpl'),
        name: '',
        description: '',
        isDefault: false,
        items: [],
        createdAt: now,
        updatedAt: now,
      });
      setName('');
      setDescription('');
      setItems([]);
    }
    setNewItemTitle('');
    setNewItemCategory(categories[0]?.id ?? 'ssc_cgl');
    setNewItemMinutes('30');
    setNewItemPriority('medium');
    setError('');
  };

  const addItem = () => {
    const trimmed = newItemTitle.trim();
    if (!trimmed) return;
    setItems((prev) => [
      ...prev,
      {
        key: generateId('item'),
        title: trimmed,
        categoryId: newItemCategory,
        priority: newItemPriority,
        plannedMinutes: Math.max(0, Math.round(Number(newItemMinutes) || 0)),
      },
    ]);
    setNewItemTitle('');
  };

  const saveEditor = async () => {
    if (!editing) return;
    if (!name.trim()) {
      setError('Template name is required.');
      return;
    }
    if (items.length === 0) {
      setError('Add at least one task to the template.');
      return;
    }
    await onSaveTemplate({
      ...editing,
      name: name.trim(),
      description: description.trim(),
      items,
      updatedAt: new Date().toISOString(),
    });
    setEditing(null);
  };

  const catMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <Modal
      open={open}
      onClose={() => {
        setEditing(null);
        onClose();
      }}
      title={editing ? 'Edit Template' : 'Task Templates'}
      subtitle={
        editing
          ? 'Customize reusable tasks saved in this template.'
          : `Apply a template to ${selectedDate} with one tap (duplicates are skipped automatically).`
      }
      maxWidthClass="max-w-xl"
    >
      {editing ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C86D3B] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to templates
          </button>

          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1">
              Template Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Cozy Sunday Plan"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of when to use this template"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
            />
          </div>

          {/* Items list */}
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-2">
              Tasks ({items.length})
            </label>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 mb-3">
              {items.map((item, idx) => {
                const cat = catMap.get(item.categoryId);
                return (
                  <div
                    key={item.key}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F3ECE1] text-xs"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat?.color ?? '#6E5D5D' }}
                    />
                    <span className="flex-1 font-medium text-[#3B2F2F] truncate">
                      {item.title}
                    </span>
                    <span className="text-[#6E5D5D] shrink-0">
                      {formatDuration(item.plannedMinutes)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 rounded hover:bg-[#FAF6F0] text-[#6E5D5D] hover:text-[#A64032]"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#E8DEC8] space-y-2.5">
              <p className="text-[11px] font-semibold text-[#6E5D5D]">Add task to template</p>
              <input
                type="text"
                value={newItemTitle}
                onChange={(e) => setNewItemTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItem();
                  }
                }}
                placeholder="Task title..."
                className="w-full px-3 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F] focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="px-2 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName}
                    </option>
                  ))}
                </select>
                <select
                  value={newItemPriority}
                  onChange={(e) => setNewItemPriority(e.target.value as TaskPriority)}
                  className="px-2 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={600}
                  value={newItemMinutes}
                  onChange={(e) => setNewItemMinutes(e.target.value)}
                  placeholder="Min"
                  className="px-2.5 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
                />
              </div>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#3B2F2F] text-[#FAF6F0] hover:bg-[#524343] transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Task Item
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#A64032] bg-[#A64032]/10 px-3 py-2 rounded-xl">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-[#F3ECE1] text-[#3B2F2F]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveEditor}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition"
            >
              Save Template
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openEditor(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#3B2F2F] text-[#FAF6F0] hover:bg-[#524343] transition"
            >
              <Plus className="w-3.5 h-3.5" /> Create Template
            </button>
          </div>

          {templates.map((tpl) => {
            const totalMin = tpl.items.reduce((s, i) => s + (i.plannedMinutes || 0), 0);
            return (
              <div
                key={tpl.id}
                className="p-4 rounded-2xl bg-[#F3ECE1] border border-[#E8DEC8] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#C86D3B] shrink-0" />
                      <h3 className="font-serif text-base font-semibold text-[#3B2F2F]">
                        {tpl.name}
                      </h3>
                    </div>
                    {tpl.description && (
                      <p className="text-xs text-[#6E5D5D] mt-1 leading-relaxed">
                        {tpl.description}
                      </p>
                    )}
                    <p className="text-[11px] text-[#6E5D5D]/85 mt-1">
                      {tpl.items.length} tasks • ~{formatDuration(totalMin)} planned
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      await onApplyTemplate(tpl);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition"
                  >
                    <Check className="w-3.5 h-3.5" /> Apply to Day
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(tpl)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-[#FAF6F0] text-[#3B2F2F] border border-[#E8DEC8] hover:bg-[#E8DEC8]/50 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTemplate(tpl.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-[#A64032] hover:bg-[#A64032]/10 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
