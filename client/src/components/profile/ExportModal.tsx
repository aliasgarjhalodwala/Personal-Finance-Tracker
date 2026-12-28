import React, { useState } from 'react';
import { X, FileSpreadsheet, FileCode, FileText, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { transactionsApi } from '../../api/transactions';
import { fromMinorUnits } from '../../utils/currency';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

interface ExportModalProps {
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ onClose }) => {
  const [formatType, setFormatType] = useState<'csv' | 'json' | 'pdf'>('csv');
  const [selectedType, setSelectedType] = useState<'all' | 'expense' | 'income'>('all');
  const [isExporting, setIsExporting] = useState(false);
  const { success, error } = useToast();
  const { user } = useAuth();

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const transactions = await transactionsApi.list({
        type: selectedType !== 'all' ? selectedType : undefined,
        limit: 5000
      });

      if (transactions.length === 0) {
        error('No transactions available to export');
        return;
      }

      const dateStr = new Date().toISOString().split('T')[0];

      if (formatType === 'json') {
        const jsonBlob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(jsonBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions_${user?.name || 'user'}_${dateStr}.json`;
        a.click();
        URL.revokeObjectURL(url);
        success('JSON export downloaded successfully!');
      } else if (formatType === 'csv') {
        const rows = [
          ['ID', 'Date', 'Time', 'Type', 'Title', 'Category', 'Amount (INR)', 'Payment Method', 'Notes', 'Tags']
        ];
        transactions.forEach((t) => {
          rows.push([
            t.id,
            t.date,
            t.time || '',
            t.type.toUpperCase(),
            `"${t.title.replace(/"/g, '""')}"`,
            t.category?.name || 'Uncategorized',
            fromMinorUnits(t.amount).toFixed(2),
            t.paymentMethod || '',
            `"${(t.notes || '').replace(/"/g, '""')}"`,
            `"${t.tags.join('; ')}"`
          ]);
        });

        const csvContent = rows.map((r) => r.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions_${user?.name || 'user'}_${dateStr}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        success('CSV export downloaded successfully!');
      } else if (formatType === 'pdf') {
        const doc = new jsPDF();

        // PDF Header
        doc.setFontSize(20);
        doc.setTextColor(217, 119, 87);
        doc.text('Personal Expense Tracker Report', 14, 22);

        doc.setFontSize(10);
        doc.setTextColor(120, 114, 104);
        doc.text(`User: ${user?.name || 'Ali'} (${user?.email || ''})`, 14, 30);
        doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB')} • Currency: ₹ INR`, 14, 36);

        const tableBody = transactions.map((t) => [
          t.date,
          t.type.toUpperCase(),
          t.title,
          t.category?.name || 'Uncategorized',
          t.paymentMethod || 'UPI',
          `${t.type === 'income' ? '+' : '-'}₹${fromMinorUnits(t.amount).toLocaleString('en-IN')}`
        ]);

        autoTable(doc, {
          startY: 44,
          head: [['Date', 'Type', 'Title', 'Category', 'Method', 'Amount']],
          body: tableBody,
          headStyles: { fillColor: [217, 119, 87], textColor: [255, 255, 255], fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [250, 247, 242] },
          styles: { fontSize: 9, cellPadding: 4 }
        });

        doc.save(`financial_report_${user?.name || 'user'}_${dateStr}.pdf`);
        success('PDF statement generated and downloaded!');
      }

      onClose();
    } catch (err: any) {
      error(err.message || 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  const formats = [
    {
      id: 'csv' as const,
      name: 'CSV',
      sub: 'Spreadsheet',
      icon: FileSpreadsheet,
      tint: 'var(--accent-income)',
      tintBg: 'var(--accent-income-bg)'
    },
    {
      id: 'pdf' as const,
      name: 'PDF',
      sub: 'Statement',
      icon: FileText,
      tint: 'var(--accent-danger)',
      tintBg: 'var(--accent-danger-bg)'
    },
    {
      id: 'json' as const,
      name: 'JSON',
      sub: 'Raw data',
      icon: FileCode,
      tint: 'var(--accent-info)',
      tintBg: 'var(--accent-info-bg)'
    }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label="Export financial data"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 460 }}
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title">Export your data</h2>
            <p className="modal-sub">Take a copy of your transactions in the format you need.</p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="format-tiles">
          {formats.map((f) => {
            const Icon = f.icon;
            const selected = formatType === f.id;
            return (
              <button
                key={f.id}
                type="button"
                className={`format-tile ${selected ? 'selected' : ''}`}
                onClick={() => setFormatType(f.id)}
                aria-pressed={selected}
              >
                <span className="format-tile-icon" style={{ background: f.tintBg, color: f.tint }}>
                  <Icon size={18} />
                </span>
                <span className="format-tile-name">{f.name}</span>
                <span className="format-tile-sub">{f.sub}</span>
              </button>
            );
          })}
        </div>

        <div className="select-row">
          <span className="select-row-label">Include</span>
          <select
            className="select-control"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as any)}
            aria-label="Transactions to include"
          >
            <option value="all">All transactions</option>
            <option value="expense">Expenses only</option>
            <option value="income">Income only</option>
          </select>
        </div>

        <button
          className="btn-primary"
          onClick={handleExport}
          disabled={isExporting}
          style={{ width: '100%' }}
        >
          <Download size={17} />
          <span>{isExporting ? 'Generating report…' : `Download ${formatType.toUpperCase()}`}</span>
        </button>
      </div>
    </div>
  );
};
