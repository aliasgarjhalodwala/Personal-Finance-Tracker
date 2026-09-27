import React, { useState } from 'react';
import { X, Check, Plus } from 'lucide-react';
import { Category } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';

interface CategoryPickerModalProps {
  categories: Category[];
  selectedCategoryId: string;
  type: 'expense' | 'income';
  onSelect: (category: Category) => void;
  onClose: () => void;
  onCreateCustom?: (name: string, icon: string, color: string, type: 'expense' | 'income') => Promise<void>;
}

export const CategoryPickerModal: React.FC<CategoryPickerModalProps> = ({
  categories,
  selectedCategoryId,
  type,
  onSelect,
  onClose,
  onCreateCustom
}) => {
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customColor, setCustomColor] = useState('#3B82F6');
  const [customIcon, setCustomIcon] = useState('more-horizontal');

  // Filter categories by type (or allow all)
  const filtered = categories.filter((c) => c.type === type || c.isSystem);

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !onCreateCustom) return;
    await onCreateCustom(customName.trim(), customIcon, customColor, type);
    setShowAddCustom(false);
    setCustomName('');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="bottom-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{ maxHeight: '85%' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            Select Category
          </h2>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              border: 'none',
              backgroundColor: 'var(--bg-input)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-secondary)'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Category List (Screen 4) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {filtered.map((cat) => {
            const isSelected = cat.id === selectedCategoryId;
            return (
              <div
                key={cat.id}
                onClick={() => {
                  onSelect(cat);
                  onClose();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 16,
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                  transition: 'background-color 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <CategoryIcon icon={cat.icon} name={cat.name} color={cat.color} size={20} />
                  <span style={{ fontSize: 15, fontWeight: isSelected ? 700 : 500, color: 'var(--text-primary)' }}>
                    {cat.name}
                  </span>
                </div>

                {isSelected && (
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF'
                    }}
                  >
                    <Check size={14} strokeWidth={3} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add custom category toggle */}
        {onCreateCustom && !showAddCustom && (
          <button
            onClick={() => setShowAddCustom(true)}
            style={{
              marginTop: 16,
              padding: '12px',
              borderRadius: 16,
              border: '1px dashed var(--border-color)',
              backgroundColor: 'transparent',
              color: 'var(--primary)',
              fontSize: 14,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
            <span>Add Custom Category</span>
          </button>
        )}

        {showAddCustom && (
          <form onSubmit={handleAddCustom} style={{ marginTop: 16, padding: 16, borderRadius: 16, backgroundColor: 'var(--bg-input)' }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>New Custom Category</h4>
            <input
              type="text"
              placeholder="Category Name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              style={{
                width: '100%',
                height: 42,
                borderRadius: 12,
                border: '1px solid var(--border-color)',
                padding: '0 12px',
                fontSize: 14,
                marginBottom: 12,
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)'
              }}
              required
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setShowAddCustom(false)}
                style={{
                  flex: 1,
                  height: 38,
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'transparent',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                style={{ flex: 1, height: 38, borderRadius: 10, fontSize: 13 }}
              >
                Save
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
