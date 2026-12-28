import React, { useState } from 'react';
import { X, Check, Plus } from 'lucide-react';
import { Category } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';
import { CategoryFormModal } from '../categories/CategoryFormModal';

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

  // Filter categories by type (or allow all)
  const filtered = categories.filter((c) => c.type === type || c.isSystem);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label="Select category"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 440, maxHeight: '85vh' }}
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title">Select category</h2>
            <p className="modal-sub">
              Choose where this {type === 'income' ? 'income' : 'expense'} belongs.
            </p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="picker-list">
          {filtered.map((cat) => {
            const isSelected = cat.id === selectedCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                className={`picker-row ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  onSelect(cat);
                  onClose();
                }}
              >
                <span className="picker-row-main">
                  <CategoryIcon icon={cat.icon} name={cat.name} color={cat.color} size={18} />
                  <span className="picker-row-label">{cat.name}</span>
                </span>

                {isSelected && (
                  <span className="picker-check">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {onCreateCustom && (
          <button
            type="button"
            className="picker-dash-btn"
            onClick={() => setShowAddCustom(true)}
          >
            <Plus size={15} />
            <span>Create custom category</span>
          </button>
        )}

        {showAddCustom && onCreateCustom && (
          <CategoryFormModal
            initialType={type}
            onClose={() => setShowAddCustom(false)}
            onSave={async (name, icon, color, catType) => {
              await onCreateCustom(name, icon, color, catType);
              setShowAddCustom(false);
            }}
          />
        )}
      </div>
    </div>
  );
};
