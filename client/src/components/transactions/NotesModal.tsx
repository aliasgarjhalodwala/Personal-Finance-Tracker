import React, { useState } from 'react';
import { X, StickyNote } from 'lucide-react';

interface NotesModalProps {
  initialNotes: string;
  onSave: (notes: string) => void;
  onClose: () => void;
}

export const NotesModal: React.FC<NotesModalProps> = ({
  initialNotes,
  onSave,
  onClose
}) => {
  const [notes, setNotes] = useState(initialNotes || '');
  const maxLength = 200;

  const handleDone = () => {
    onSave(notes);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label="Transaction note"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 460 }}
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title">Add a note</h2>
            <p className="modal-sub">A little context for future you.</p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="notes-editor">
          <textarea
            autoFocus
            value={notes}
            maxLength={maxLength}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Morning coffee with the team at Blue Tokai…"
          />
          <div className="notes-editor-foot">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <StickyNote size={12} />
              Optional
            </span>
            <span>
              {notes.length}/{maxLength}
            </span>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleDone}>
            Save note
          </button>
        </div>
      </div>
    </div>
  );
};
