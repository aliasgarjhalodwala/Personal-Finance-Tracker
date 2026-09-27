import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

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
    <div className="modal-overlay" style={{ justifyContent: 'flex-start', padding: 0 }}>
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: 'var(--bg-app)',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px'
        }}
      >
        {/* Navigation Bar (Screen 13) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <button
            onClick={onClose}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={18} />
          </button>

          <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Notes</h2>

          <button
            onClick={handleDone}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontWeight: 700,
              fontSize: 15,
              cursor: 'pointer'
            }}
          >
            Done
          </button>
        </div>

        {/* Notes Textarea & Character Counter */}
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 18 }}>
          <textarea
            autoFocus
            value={notes}
            maxLength={maxLength}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add a note (e.g. Morning coffee with team at Starbucks)..."
            style={{
              flex: 1,
              width: '100%',
              border: 'none',
              outline: 'none',
              resize: 'none',
              fontFamily: 'var(--font-main)',
              fontSize: 15,
              lineHeight: 1.6,
              backgroundColor: 'transparent',
              color: 'var(--text-primary)'
            }}
          />
          <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            {notes.length}/{maxLength}
          </div>
        </div>
      </div>
    </div>
  );
};
