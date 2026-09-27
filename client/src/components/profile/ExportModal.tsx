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
        doc.setTextColor(21, 50, 41);
        doc.text('Personal Expense Tracker Report', 14, 22);

        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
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
          headStyles: { fillColor: [21, 50, 41], textColor: [255, 255, 255], fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [248, 250, 248] },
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            Export Financial Data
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
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Format Selection Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
          <div
            onClick={() => setFormatType('csv')}
            className="card card-interactive"
            style={{
              textAlign: 'center',
              padding: 14,
              cursor: 'pointer',
              borderColor: formatType === 'csv' ? 'var(--primary)' : 'var(--border-subtle)',
              backgroundColor: formatType === 'csv' ? 'var(--primary-light)' : 'var(--bg-card)'
            }}
          >
            <FileSpreadsheet size={26} style={{ color: '#10B981', margin: '0 auto 6px auto' }} />
            <span style={{ fontSize: 13, fontWeight: 700, display: 'block', color: 'var(--text-primary)' }}>CSV</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Excel table</span>
          </div>

          <div
            onClick={() => setFormatType('pdf')}
            className="card card-interactive"
            style={{
              textAlign: 'center',
              padding: 14,
              cursor: 'pointer',
              borderColor: formatType === 'pdf' ? 'var(--primary)' : 'var(--border-subtle)',
              backgroundColor: formatType === 'pdf' ? 'var(--primary-light)' : 'var(--bg-card)'
            }}
          >
            <FileText size={26} style={{ color: '#EF4444', margin: '0 auto 6px auto' }} />
            <span style={{ fontSize: 13, fontWeight: 700, display: 'block', color: 'var(--text-primary)' }}>PDF</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Statement</span>
          </div>

          <div
            onClick={() => setFormatType('json')}
            className="card card-interactive"
            style={{
              textAlign: 'center',
              padding: 14,
              cursor: 'pointer',
              borderColor: formatType === 'json' ? 'var(--primary)' : 'var(--border-subtle)',
              backgroundColor: formatType === 'json' ? 'var(--primary-light)' : 'var(--bg-card)'
            }}
          >
            <FileCode size={26} style={{ color: '#3B82F6', margin: '0 auto 6px auto' }} />
            <span style={{ fontSize: 13, fontWeight: 700, display: 'block', color: 'var(--text-primary)' }}>JSON</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Raw data</span>
          </div>
        </div>

        {/* Filter Selection */}
        <div className="card" style={{ padding: '6px 16px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Include Transactions</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              style={{ border: 'none', background: 'none', color: 'var(--primary)', fontWeight: 700, fontSize: 14, outline: 'none', cursor: 'pointer' }}
            >
              <option value="all">All (Income & Expenses)</option>
              <option value="expense">Expenses Only</option>
              <option value="income">Income Only</option>
            </select>
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={handleExport}
          disabled={isExporting}
        >
          <Download size={18} />
          <span>{isExporting ? 'Generating Report...' : `Download ${formatType.toUpperCase()}`}</span>
        </button>
      </div>
    </div>
  );
};
