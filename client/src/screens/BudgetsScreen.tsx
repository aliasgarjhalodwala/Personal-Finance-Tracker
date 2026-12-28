import React, { useState } from 'react';
import { Plus, PiggyBank, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Budget, Category } from '../types';
import { BudgetCard } from '../components/budgets/BudgetCard';
import { AddBudgetModal } from '../components/budgets/AddBudgetModal';
import { formatMonthDisplay, getRecentMonths } from '../utils/date';
import { useCurrency } from '../context/CurrencyContext';
import { EmptyState } from '../components/layout/EmptyState';

interface BudgetsScreenProps {
  budgets: Budget[];
  categories: Category[];
  activeMonth: string;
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

  const monthOptions = getRecentMonths(6);

  const totalBudgetLimit = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalBudgetSpent = budgets.reduce((acc, b) => acc + (b.spent || 0), 0);
  const totalRemaining = Math.max(0, totalBudgetLimit - totalBudgetSpent);
  const overallPercentage = totalBudgetLimit > 0
    ? Math.round((totalBudgetSpent / totalBudgetLimit) * 100)
    : 0;

  const overBudgetCount = budgets.filter(b => (b.spent || 0) > b.amount).length;
  const progressColor = overallPercentage > 100
    ? 'var(--accent-danger)'
    : overallPercentage > 80
    ? 'var(--accent-warning)'
    : 'var(--primary)';

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-head-main">
          <div className="eyebrow">Planning</div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">
            Give every category a gentle boundary — set limits and get a nudge before you cross them.
          </p>
        </div>

        <div className="head-actions">
          <select
            className="select-control"
            style={{ width: 172 }}
            value={activeMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            aria-label="Budget month"
          >
            {monthOptions.map((m) => (
              <option key={m} value={m}>{formatMonthDisplay(m)}</option>
            ))}
          </select>

          <button className="btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            <Plus size={15} strokeWidth={2.5} />
            <span>Create budget</span>
          </button>
        </div>
      </div>

      {budgets.length > 0 && (
        <section className="card budget-overview">
          <div className="budget-overview-grid">
            <div>
              <div className="overview-metric-label">Total budgeted</div>
              <div className="overview-metric-value">{format(totalBudgetLimit)}</div>
            </div>

            <div>
              <div className="overview-metric-label">Total spent</div>
              <div className={`overview-metric-value ${totalBudgetSpent > totalBudgetLimit ? 'negative' : ''}`}>
                {format(totalBudgetSpent)}
              </div>
            </div>

            <div>
              <div className="overview-metric-label">Remaining</div>
              <div className={`overview-metric-value ${totalRemaining > 0 ? 'positive' : 'negative'}`}>
                {format(totalRemaining)}
              </div>
            </div>

            <div>
              <div className="overview-metric-label">Budget health</div>
              <div style={{ marginTop: 8 }}>
                {overBudgetCount > 0 ? (
                  <span className="chip chip-expense">
                    <AlertTriangle size={13} /> {overBudgetCount} exceeded
                  </span>
                ) : (
                  <span className="chip chip-income">
                    <CheckCircle2 size={13} /> On track
                  </span>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className="overview-progress-head">
              <span>Monthly budget used</span>
              <span>{overallPercentage}%</span>
            </div>
            <div className="overview-progress">
              <span style={{ width: `${Math.min(100, overallPercentage)}%`, backgroundColor: progressColor }} />
            </div>
          </div>
        </section>
      )}

      {budgets.length === 0 && !isLoading ? (
        <EmptyState
          icon={<PiggyBank size={48} style={{ color: 'var(--primary)' }} />}
          title="No budgets for this month"
          description="Set spending limits for your favourite categories to keep expenses in check."
          buttonText="Create budget"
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
