import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  ReceiptText,
  PiggyBank,
  Plus,
  Minus,
  BarChart3,
  Wallet
} from 'lucide-react';
import { DashboardSummary, Transaction, Budget } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { SpendingBarChart } from '../components/reports/SpendingBarChart';
import { CategoryBreakdown } from '../components/reports/CategoryBreakdown';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { formatMonthDisplay, formatDateLabel } from '../utils/date';

interface HomeScreenProps {
  summary: DashboardSummary | null;
  recentTransactions: Transaction[];
  budgets?: Budget[];
  activeMonth?: string;
  onSeeAllTransactions: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onBalanceCardClick?: () => void;
  onNavigateTab?: (tab: any) => void;
  onAddTransaction?: (type: 'expense' | 'income') => void;
  isLoading?: boolean;
}

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  summary,
  recentTransactions,
  budgets = [],
  activeMonth = new Date().toISOString().slice(0, 7),
  onSeeAllTransactions,
  onSelectTransaction,
  onBalanceCardClick,
  onNavigateTab,
  onAddTransaction,
  isLoading: _isLoading
}) => {
  const { format } = useCurrency();
  const { user } = useAuth();

  const firstName = user?.name?.split(' ')[0] || 'there';
  const availableBalance = summary?.availableBalance ?? 0;
  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;
  const balanceChange = summary?.balanceChangePercentage ?? 0;
  const spendingChange = summary?.spendingChangePercentage ?? 0;

  const savingsRate = totalIncome > 0
    ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100))
    : 0;

  const monthlyTrend = summary?.monthlyTrend || [];
  const categoryBreakdown = summary?.categoryBreakdown || [];

  const totalBudgeted = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalBudgetSpent = budgets.reduce((acc, b) => acc + (b.spent || 0), 0);
  const budgetRemaining = Math.max(0, totalBudgeted - totalBudgetSpent);
  const budgetPct = totalBudgeted > 0 ? Math.round((totalBudgetSpent / totalBudgeted) * 100) : 0;

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-head-main">
          <div className="eyebrow">{getGreeting()}, {firstName}</div>
          <h1 className="page-title">Your money, <em>in focus.</em></h1>
          <p className="page-subtitle">
            A quiet, clear view of {formatMonthDisplay(activeMonth)} — what came in, what went out, and what's left.
          </p>
        </div>

        <div className="head-actions">
          <button className="btn-secondary btn-sm" onClick={onSeeAllTransactions}>
            <ReceiptText size={15} />
            <span>Activity</span>
          </button>
          <button className="btn-primary btn-sm" onClick={() => onAddTransaction?.('expense')}>
            <Plus size={15} strokeWidth={2.5} />
            <span>Add expense</span>
          </button>
        </div>
      </div>

      {/* Hero balance + key stats */}
      <section className="dash-top">
        <div className="balance-hero">
          <div>
            <div className="hero-top">
              <span className="hero-label">
                <Wallet size={14} />
                Total balance
              </span>
              <span className="hero-month">{formatMonthDisplay(activeMonth)}</span>
            </div>

            <div className="hero-amount">{format(availableBalance)}</div>

            <div className="hero-meta">
              <span className={`hero-delta ${balanceChange < 0 ? 'negative' : ''}`}>
                {balanceChange >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
                {Math.abs(balanceChange)}%
              </span>
              <span className="hero-note">compared with last month</span>
            </div>
          </div>

          <div className="hero-actions">
            <button className="hero-action" onClick={() => onAddTransaction?.('expense')}>
              <span className="hero-action-icon"><Minus size={19} strokeWidth={2.2} /></span>
              <span className="hero-action-label">Add expense</span>
            </button>
            <button className="hero-action" onClick={() => onAddTransaction?.('income')}>
              <span className="hero-action-icon"><Plus size={19} strokeWidth={2.2} /></span>
              <span className="hero-action-label">Add income</span>
            </button>
            <button className="hero-action" onClick={onBalanceCardClick || (() => onNavigateTab?.('insights'))}>
              <span className="hero-action-icon"><BarChart3 size={18} strokeWidth={2} /></span>
              <span className="hero-action-label">Insights</span>
            </button>
          </div>
        </div>

        <div className="hero-side">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Income</span>
              <span className="stat-icon income"><ArrowUpRight size={14} strokeWidth={2.3} /></span>
            </div>
            <div className="stat-value">{format(totalIncome)}</div>
            <div className="stat-foot">
              <span>{totalIncome > 0 ? 'Total inflow this month' : 'No income recorded yet'}</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Expenses</span>
              <span className="stat-icon expense"><ArrowDownLeft size={14} strokeWidth={2.3} /></span>
            </div>
            <div className="stat-value">{format(totalExpenses)}</div>
            <div className="stat-foot">
              <span className={`chip ${spendingChange <= 0 ? 'chip-income' : 'chip-expense'}`}>
                {spendingChange <= 0 ? '↓' : '↑'} {Math.abs(spendingChange)}%
              </span>
              <span>vs last month</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Savings rate</span>
              <span className="stat-icon savings"><TrendingUp size={14} /></span>
            </div>
            <div className="stat-value positive">{savingsRate}%</div>
            <div>
              <div className="stat-progress">
                <span style={{ width: `${Math.min(100, savingsRate)}%`, background: 'var(--accent-info)' }} />
              </div>
              <div className="stat-foot" style={{ marginTop: 6 }}>
                <span>{savingsRate > 0 ? 'of income kept' : 'Nothing saved yet'}</span>
              </div>
            </div>
          </div>

          <div
            className="stat-card"
            onClick={() => onNavigateTab?.('budgets')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-top">
              <span className="stat-label">Budget left</span>
              <span className="stat-icon budget"><PiggyBank size={14} /></span>
            </div>
            <div className={`stat-value ${totalBudgeted > 0 && budgetPct > 100 ? 'negative' : ''}`}>
              {totalBudgeted > 0 ? format(budgetRemaining) : '—'}
            </div>
            {totalBudgeted > 0 ? (
              <div>
                <div className="stat-progress">
                  <span
                    style={{
                      width: `${Math.min(100, budgetPct)}%`,
                      background: budgetPct > 100 ? 'var(--accent-danger)' : budgetPct > 80 ? 'var(--accent-warning)' : 'var(--primary)'
                    }}
                  />
                </div>
                <div className="stat-foot" style={{ marginTop: 6 }}>
                  <span>{budgetPct}% of budget used</span>
                </div>
              </div>
            ) : (
              <div className="stat-foot">
                <span>No budgets set for this month</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trend + category breakdown */}
      <section className="grid-main-side">
        <div className="card section-card">
          <div className="section-head">
            <div>
              <h2 className="section-title">Cash flow</h2>
              <p className="section-sub">Monthly spending rhythm over the last six months</p>
            </div>
            <span className="chip chip-neutral">{formatMonthDisplay(activeMonth)}</span>
          </div>

          {monthlyTrend.length === 0 ? (
            <div className="empty-note">No transaction history recorded yet.</div>
          ) : (
            <SpendingBarChart monthlyTrend={monthlyTrend} activeMonthKey={activeMonth} height={172} />
          )}
        </div>

        <div className="card section-card">
          <div className="section-head">
            <div>
              <h2 className="section-title">Spending by category</h2>
              <p className="section-sub">Where your money went this month</p>
            </div>
            {onNavigateTab && (
              <button className="text-link" onClick={() => onNavigateTab('insights')}>
                Details <ArrowRight size={13} />
              </button>
            )}
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="empty-note">No categorized expenses for this month.</div>
          ) : (
            <CategoryBreakdown categories={categoryBreakdown.slice(0, 4)} />
          )}
        </div>
      </section>

      {/* Recent transactions */}
      <section className="card section-card tx-list-card">
        <div className="section-head">
          <div>
            <h2 className="section-title">Recent activity</h2>
            <p className="section-sub">Your latest money movements, all in one place</p>
          </div>
          <button className="text-link" onClick={onSeeAllTransactions}>
            See all <ArrowRight size={13} />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="empty-note">
            Nothing here yet. Add your first transaction to start seeing the full picture.
          </div>
        ) : (
          <div className="tx-list">
            {recentTransactions.slice(0, 6).map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  className="tx-row"
                  onClick={() => onSelectTransaction(tx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTransaction(tx);
                    }
                  }}
                >
                  <div className="tx-row-main">
                    <CategoryIcon
                      icon={tx.category?.icon}
                      name={tx.title}
                      color={tx.category?.color || (isIncome ? '#3f8f6b' : '#8b8d97')}
                      size={19}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="tx-row-title">{tx.title}</div>
                      <div className="tx-row-sub">
                        <span>{tx.category?.name || (isIncome ? 'Income' : 'Expense')}</span>
                        <span className="dot" />
                        <span>{tx.paymentMethod || 'UPI'}</span>
                        {tx.notes && (
                          <>
                            <span className="dot" />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx.notes}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="tx-row-right">
                    <span className="tx-row-date">{formatDateLabel(tx.date)}</span>
                    <span className={`tx-row-amount ${isIncome ? 'income' : ''}`}>
                      {isIncome ? '+' : '−'}{format(tx.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
