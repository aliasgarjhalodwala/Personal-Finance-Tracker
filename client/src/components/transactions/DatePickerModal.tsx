import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface DatePickerModalProps {
  initialDate: string; // YYYY-MM-DD
  initialTime?: string; // HH:mm or 10:42 AM
  onSelect: (date: string, time?: string) => void;
  onClose: () => void;
}

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  initialDate,
  initialTime = '10:42 AM',
  onSelect,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'date' | 'time'>('date');
  const [selectedDate, setSelectedDate] = useState(new Date(initialDate || new Date()));
  const [timeValue, setTimeValue] = useState(initialTime);

  const [currentYear, setCurrentYear] = useState(selectedDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(selectedDate.getMonth()); // 0-11

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Calculate calendar days
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthTotalDays = new Date(currentYear, currentMonth, 0).getDate();

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentYear, currentMonth, day);
    setSelectedDate(newDate);
  };

  const handleDone = () => {
    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const d = String(selectedDate.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    onSelect(dateStr, timeValue);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="bottom-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{ padding: '24px 20px 32px 20px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Select Date</h3>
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
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Date / Time Tabs (Screen 12) */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg-input)',
            borderRadius: 14,
            padding: 4,
            marginBottom: 20
          }}
        >
          <button
            onClick={() => setActiveTab('date')}
            style={{
              flex: 1,
              height: 36,
              borderRadius: 10,
              border: 'none',
              backgroundColor: activeTab === 'date' ? 'var(--bg-card)' : 'transparent',
              color: activeTab === 'date' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: activeTab === 'date' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Date
          </button>
          <button
            onClick={() => setActiveTab('time')}
            style={{
              flex: 1,
              height: 36,
              borderRadius: 10,
              border: 'none',
              backgroundColor: activeTab === 'time' ? 'var(--bg-card)' : 'transparent',
              color: activeTab === 'time' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: activeTab === 'time' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Time
          </button>
        </div>

        {activeTab === 'date' ? (
          <div>
            {/* Month Navigator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                {monthNames[currentMonth]} {currentYear}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={handlePrevMonth}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={handleNextMonth}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Days of week */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: 8 }}>
              {daysOfWeek.map((d) => (
                <span key={d} style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
                  {d}
                </span>
              ))}
            </div>

            {/* Calendar grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
              {/* Prev month fill */}
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div
                  key={`prev-${i}`}
                  style={{
                    height: 38,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    color: 'var(--text-muted)',
                    opacity: 0.4
                  }}
                >
                  {prevMonthTotalDays - firstDayIndex + i + 1}
                </div>
              ))}

              {/* Current month days */}
              {Array.from({ length: totalDays }).map((_, i) => {
                const day = i + 1;
                const isSelected =
                  selectedDate.getDate() === day &&
                  selectedDate.getMonth() === currentMonth &&
                  selectedDate.getFullYear() === currentYear;

                return (
                  <button
                    key={`day-${day}`}
                    onClick={() => handleDateClick(day)}
                    style={{
                      height: 38,
                      borderRadius: 19,
                      border: 'none',
                      backgroundColor: isSelected ? 'var(--primary)' : 'transparent',
                      color: isSelected ? '#FFFFFF' : 'var(--text-primary)',
                      fontWeight: isSelected ? 800 : 500,
                      fontSize: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ padding: '20px 0', textAlign: 'center' }}>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
              Transaction Time
            </label>
            <input
              type="text"
              value={timeValue}
              onChange={(e) => setTimeValue(e.target.value)}
              placeholder="10:42 AM"
              style={{
                fontSize: 22,
                fontWeight: 700,
                textAlign: 'center',
                padding: '12px 16px',
                borderRadius: 14,
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-input)',
                color: 'var(--text-primary)',
                width: 180
              }}
            />
          </div>
        )}

        <button
          className="btn-primary"
          onClick={handleDone}
          style={{ marginTop: 24 }}
        >
          Done
        </button>
      </div>
    </div>
  );
};
