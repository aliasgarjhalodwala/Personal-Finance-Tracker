import React, { useState } from 'react';
import { Plus, PiggyBank, ChevronDown, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Budget, Category } from '../types';
import { BudgetCard } from '../components/budgets/BudgetCard';
import { AddBudgetModal } from '../components/budgets/AddBudgetModal';
import { formatMonthDisplay, getRecentMonths } from '../utils/date';
import { useCurrency } from '../context/CurrencyContext';
import { EmptyState } from '../components/layout/EmptyState';

interface BudgetsScreenProps {
  budgets: Budget[];
  categories: Category[];
  activeMonth: string; // YYYY-MM
  onMonthChange: (month: string) => void;
  onSaveBudget: (data: {
    categoryId: string;
    amountInMinorUnits: number;
    month: string;
    alertThreshold: number;
  }) => Promise<void>;
  onUpdateBudget: (id: string, updates: any) => Promise<void>;
  onDeleteBudget: (id: string) => Promise<void>;
  isLoading?: boolean;
}

export const BudgetsScreen: React.FC<BudgetsScreenProps> = ({
  budgets,
  categories,
  activeMonth,
  onMonthChange,
  onSaveBudget,
  onUpdateBudget,
  onDeleteBudget,
  isLoading
}) => {
  const { format } = useCurrency();
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Dynamically generate the past 6 calendar months
  const monthOptions = getRecentMonths(6);

  // Calculate totals
  const totalBudgetLimit = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalBudgetSpent = budgets.reduce((acc, b) => acc + (b.spent || 0), 0);
  const totalRemaining = Math.max(0, totalBudgetLimit - totalBudgetSpent);
  const overallPercentage = totalBudgetLimit > 0
    ? Math.round((totalBudgetSpent / totalBudgetLimit) * 100)
    : 0;

  const overBudgetCount = budgets.filter(b => (b.spent || 0) > b.amount).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header & Month Selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            Category Budgets
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            Set category spending limits and monitor threshold alarms
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Month Selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={activeMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              style={{
                appearance: 'none',
                WebkitAppearance: 'none',
                height: 38,
                padding: '0 32px 0 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  {formatMonthDisplay(m)}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                color: 'var(--text-secondary)'
              }}
            />
          </div>

          <button
            className="btn-primary"
            onClick={() => setShowAddModal(true)}
            style={{ height: 38, padding: '0 14px', fontSize: 13 }}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Create Budget</span>
          </button>
        </div>
      </div>

      {/* Top Budget Summary Overview Banner */}
      {budgets.length > 0 && (
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 18 }}>
            <div>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Total Budgeted
              </span>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                {format(totalBudgetLimit)}
              </div>
            </div>

            <div>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Total Spent
              </span>
              <div style={{ fontSize: 22, fontWeight: 800, color: totalBudgetSpent > totalBudgetLimit ? '#EF4444' : 'var(--text-primary)', marginTop: 4 }}>
                {format(totalBudgetSpent)}
              </div>
            </div>

            <div>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Remaining Limit
              </span>
              <div style={{ fontSize: 22, fontWeight: 800, color: totalRemaining > 0 ? '#10B981' : '#EF4444', marginTop: 4 }}>
                {format(totalRemaining)}
              </div>
            </div>

            <div>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Budget Health
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                {overBudgetCount > 0 ? (
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#EF4444', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <AlertTriangle size={15} /> {overBudgetCount} exceeded
                  </span>
                ) : (
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#10B981', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={15} /> On Track
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Master Progress Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, marginBottom: 5, color: 'var(--text-secondary)' }}>
              <span>Monthly Budget Utilization</span>
              <span>{overallPercentage}%</span>
            </div>
            <div style={{ width: '100%', height: 8, backgroundColor: 'var(--bg-card-subtle)', borderRadius: 4, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.min(100, overallPercentage)}%`,
                  height: '100%',
                  backgroundColor: overallPercentage > 100 ? '#EF4444' : overallPercentage > 80 ? '#F59E0B' : '#10B981',
                  borderRadius: 4,
                  transition: 'width 0.4s ease'
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Budget Cards Grid */}
      {budgets.length === 0 && !isLoading ? (
        <EmptyState
          icon={<PiggyBank size={56} style={{ color: '#10B981' }} />}
          title="No budgets configured for this month"
          description="Create spending limits for your active categories to keep expenses in check."
          buttonText="Create Budget"
          onAction={() => setShowAddModal(true)}
        />
      ) : (
        <div className="grid-3">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onClick={(b) => setSelectedBudget(b)}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Budget Modal */}
      {(showAddModal || selectedBudget) && (
        <AddBudgetModal
          categories={categories}
          initialBudget={selectedBudget}
          activeMonth={activeMonth}
          onClose={() => {
            setShowAddModal(false);
            setSelectedBudget(null);
          }}
          onSave={async (data) => {
            if (selectedBudget) {
              await onUpdateBudget(selectedBudget.id, data);
            } else {
              await onSaveBudget(data);
            }
          }}
          onDelete={onDeleteBudget}
        />
      )}
    </div>
  );
};
