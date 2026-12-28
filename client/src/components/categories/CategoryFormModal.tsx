import React, { useState, useMemo } from 'react';
import { X, Check, Search, Pipette } from 'lucide-react';
import { CategoryIcon } from '../ui/CategoryIcon';
import {
  CATEGORY_ICON_DEFINITIONS,
  PRESET_CATEGORY_COLORS,
  IconDefinition
} from '../../utils/categoryIcons';

interface CategoryFormModalProps {
  initialType?: 'expense' | 'income';
  initialName?: string;
  initialIcon?: string;
  initialColor?: string;
  title?: string;
  submitText?: string;
  onClose: () => void;
  onSave: (name: string, icon: string, color: string, type: 'expense' | 'income') => Promise<void>;
}

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  initialType = 'expense',
  initialName = '',
  initialIcon = 'utensils',
  initialColor = '#EA580C',
  title = 'Create Custom Category',
  submitText,
  onClose,
  onSave
}) => {
  const [name, setName] = useState(initialName);
  const [type, setType] = useState<'expense' | 'income'>(initialType);
  const [selectedIcon, setSelectedIcon] = useState(initialIcon);
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const iconGroups = useMemo(() => {
    const groups = ['All', ...Array.from(new Set(CATEGORY_ICON_DEFINITIONS.map(i => i.category)))];
    return groups;
  }, []);

  const filteredIcons = useMemo(() => {
    return CATEGORY_ICON_DEFINITIONS.filter(item => {
      const matchesGroup = selectedGroup === 'All' || item.category === selectedGroup;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
      return matchesGroup && matchesSearch;
    });
  }, [selectedGroup, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setIsSubmitting(true);
      await onSave(name.trim(), selectedIcon, selectedColor, type);
      onClose();
    } catch {
      // Handled by caller
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 600, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="modal-head" style={{ marginBottom: 16, flexShrink: 0 }}>
          <div>
            <h2 className="modal-title">{title}</h2>
            <p className="modal-sub">Pick a name, icon and colour that feel like yours.</p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Live preview + name */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: 14,
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-color)'
            }}
          >
            <CategoryIcon
              icon={selectedIcon}
              name={name || 'Category'}
              color={selectedColor}
              size={24}
            />
            <div className="field" style={{ flex: 1, minWidth: 0 }}>
              <label className="field-label" htmlFor="category-name">Name & preview</label>
              <input
                id="category-name"
                className="input"
                type="text"
                placeholder="e.g. Fine Dining, Gym, Freelance…"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
              />
            </div>
          </div>

          {/* Type */}
          <div className="field">
            <span className="field-label">Classification</span>
            <div className="segmented" style={{ display: 'flex', width: '100%' }}>
              <button
                type="button"
                className={`segmented-btn ${type === 'expense' ? 'active' : ''}`}
                style={{ height: 36, color: type === 'expense' ? 'var(--accent-danger)' : undefined }}
                onClick={() => setType('expense')}
              >
                Expense category
              </button>
              <button
                type="button"
                className={`segmented-btn ${type === 'income' ? 'active' : ''}`}
                style={{ height: 36, color: type === 'income' ? 'var(--accent-income)' : undefined }}
                onClick={() => setType('income')}
              >
                Income category
              </button>
            </div>
          </div>

          {/* Color */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="field-label">Accent colour</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: selectedColor }} />
                {selectedColor.toUpperCase()}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
              {PRESET_CATEGORY_COLORS.map((c) => {
                const active = selectedColor.toLowerCase() === c.toLowerCase();
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    title={c}
                    aria-label={`Use colour ${c}`}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: c,
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      boxShadow: active
                        ? '0 0 0 2px var(--bg-card), 0 0 0 4px var(--text-primary)'
                        : 'inset 0 0 0 1px rgba(0,0,0,0.08)',
                      transition: 'transform 0.12s ease, box-shadow 0.12s ease',
                      transform: active ? 'scale(1.06)' : 'scale(1)'
                    }}
                  >
                    {active && <Check size={13} strokeWidth={3} />}
                  </button>
                );
              })}

              <label
                title="Select custom colour"
                style={{
                  height: 28,
                  padding: '0 10px',
                  borderRadius: 999,
                  backgroundColor: 'var(--bg-input)',
                  border: '1px dashed var(--border-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer',
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  position: 'relative'
                }}
              >
                <Pipette size={13} />
                <span>Custom</span>
                <input
                  type="color"
                  value={selectedColor.startsWith('#') && selectedColor.length === 7 ? selectedColor : '#EA580C'}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  style={{ opacity: 0, width: 0, height: 0, position: 'absolute', pointerEvents: 'none' }}
                />
              </label>
            </div>
          </div>

          {/* Icons */}
          <div>
            <span className="field-label" style={{ display: 'block', marginBottom: 8 }}>
              Icon · {CATEGORY_ICON_DEFINITIONS.length} available
            </span>

            <div className="icon-picker-search">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search icons (coffee, car, gym, bank…)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="icon-ghost"
                  style={{ padding: 2 }}
                  aria-label="Clear icon search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="icon-group-pills">
              {iconGroups.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  className={`icon-group-pill ${selectedGroup === grp ? 'active' : ''}`}
                  onClick={() => setSelectedGroup(grp)}
                >
                  {grp}
                </button>
              ))}
            </div>

            <div className="icon-grid">
              {filteredIcons.length > 0 ? (
                filteredIcons.map((item: IconDefinition) => {
                  const IconComp = item.icon;
                  const isSelected = selectedIcon === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`icon-grid-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedIcon(item.id)}
                      title={item.name}
                      style={isSelected ? { color: selectedColor } : undefined}
                    >
                      <IconComp size={19} strokeWidth={isSelected ? 2.5 : 2} />
                      <span>{item.name.split(' ')[0]}</span>
                    </button>
                  );
                })
              ) : (
                <div className="icon-grid-empty">No icons match “{searchQuery}”</div>
              )}
            </div>
          </div>

          <div className="modal-actions" style={{ marginTop: 2 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting || !name.trim()}
            >
              {isSubmitting ? 'Saving…' : submitText || (title.includes('Edit') ? 'Update category' : 'Create category')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
