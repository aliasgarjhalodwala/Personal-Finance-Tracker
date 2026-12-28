import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Clock } from 'lucide-react';
import { getCurrentTimeString } from '../../utils/date';

interface DatePickerModalProps {
  initialDate: string; // YYYY-MM-DD
  initialTime?: string; // HH:mm or h:mm AM/PM
  onSelect: (date: string, time?: string) => void;
  onClose: () => void;
}

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  initialDate,
  initialTime = getCurrentTimeString(),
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
        role="dialog"
        aria-modal="true"
        aria-label="Select date and time"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 400 }}
      >
        <div className="modal-head">
          <div>
            <h3 className="modal-title">Date & time</h3>
            <p className="modal-sub">When did this happen?</p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="segmented" style={{ display: 'flex', width: '100%', marginBottom: 16 }}>
          <button
            type="button"
            className={`segmented-btn ${activeTab === 'date' ? 'active' : ''}`}
            onClick={() => setActiveTab('date')}
          >
            Date
          </button>
          <button
            type="button"
            className={`segmented-btn ${activeTab === 'time' ? 'active' : ''}`}
            onClick={() => setActiveTab('time')}
          >
            Time
          </button>
        </div>

        {activeTab === 'date' ? (
          <div>
            <div className="cal-nav">
              <span className="cal-month">
                {monthNames[currentMonth]} {currentYear}
              </span>
              <div className="cal-nav-btns">
                <button
                  type="button"
                  className="cal-nav-btn"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="cal-nav-btn"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="cal-weekdays">
              {daysOfWeek.map((d) => (
                <span key={d} className="cal-weekday">
                  {d}
                </span>
              ))}
            </div>

            <div className="cal-grid">
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <span key={`prev-${i}`} className="cal-day outside" aria-hidden="true">
                  {prevMonthTotalDays - firstDayIndex + i + 1}
                </span>
              ))}

              {Array.from({ length: totalDays }).map((_, i) => {
                const day = i + 1;
                const isSelected =
                  selectedDate.getDate() === day &&
                  selectedDate.getMonth() === currentMonth &&
                  selectedDate.getFullYear() === currentYear;

                return (
                  <button
                    key={`day-${day}`}
                    type="button"
                    className={`cal-day ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleDateClick(day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="cal-time-panel">
            <label className="field-label" style={{ display: 'block', marginBottom: 10 }}>
              Transaction time
            </label>
            <input
              type="text"
              className="cal-time-input"
              value={timeValue}
              onChange={(e) => setTimeValue(e.target.value)}
              placeholder={getCurrentTimeString()}
            />
            <p className="modal-sub" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 10 }}>
              <Clock size={12} /> Defaults to current time; use a format like h:mm AM/PM
            </p>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={handleDone} style={{ width: '100%' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
