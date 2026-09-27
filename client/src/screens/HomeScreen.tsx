import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  ReceiptText,
  PiggyBank,
  Plus
} from 'lucide-react';
import { DashboardSummary, Transaction, Budget } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { SpendingBarChart } from '../components/reports/SpendingBarChart';
import { CategoryBreakdown } from '../components/reports/CategoryBreakdown';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { formatMonthDisplay } from '../utils/date';

interface HomeScreenProps {
  summary: DashboardSummary | null;
  recentTransactions: Transaction[];
  budgets?: Budget[];
  activeMonth?: string;
  onSeeAllTransactions: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onBalanceCardClick?: () => void;
  onNavigateTab?: (tab: any) => void;
  isLoading?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  summary,
  recentTransactions,
  budgets = [],
  activeMonth = new Date().toISOString().slice(0, 7),
  onSeeAllTransactions,
  onSelectTransaction,
  onBalanceCardClick,
  onNavigateTab,
  isLoading
}) => {
  const { format } = useCurrency();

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Top KPI Cards Grid (4 columns on desktop, 2x2 on mobile) */}
      <div className="grid-4">
        {/* Available Balance */}
        <div
          className="card card-interactive"
          onClick={onBalanceCardClick}
          style={{ cursor: 'pointer', padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Total Balance
              </span>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: 'var(--primary-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary)'
                }}
              >
                <ArrowRight size={14} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginTop: 6, letterSpacing: -0.5 }}>
              {format(availableBalance)}
            </div>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 10 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: balanceChange >= 0 ? '#10B981' : '#EF4444',
                backgroundColor: balanceChange >= 0 ? 'var(--accent-income-bg)' : 'var(--accent-danger-bg)',
                padding: '2px 6px',
                borderRadius: 6
              }}
            >
              {balanceChange >= 0 ? '↑' : '↓'} {Math.abs(balanceChange)}% vs last mo
            </span>
          </div>
        </div>

        {/* Total Income */}
        <div className="card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Monthly Income
              </span>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: 'var(--accent-income-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-income)'
                }}
              >
                <ArrowUpRight size={14} strokeWidth={2.5} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginTop: 6, letterSpacing: -0.5 }}>
              {format(totalIncome)}
            </div>
          </div>

          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10, fontWeight: 500 }}>
            {totalIncome > 0 ? 'Total recorded inflow' : 'No income recorded'}
          </div>
        </div>

        {/* Total Expenses */}
        <div className="card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Total Spent
              </span>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: 'var(--accent-danger-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#EF4444'
                }}
              >
                <ArrowDownLeft size={14} strokeWidth={2.5} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginTop: 6, letterSpacing: -0.5 }}>
              {format(totalExpenses)}
            </div>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 10 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: spendingChange <= 0 ? '#10B981' : '#EF4444',
                backgroundColor: spendingChange <= 0 ? 'var(--accent-income-bg)' : 'var(--accent-danger-bg)',
                padding: '2px 6px',
                borderRadius: 6
              }}
            >
              {spendingChange <= 0 ? '↓' : '↑'} {Math.abs(spendingChange)}% mom
            </span>
          </div>
        </div>

        {/* Savings Rate */}
        <div className="card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Savings Rate
              </span>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: 'var(--accent-info-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-info)'
                }}
              >
                <TrendingUp size={14} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#10B981', marginTop: 6, letterSpacing: -0.5 }}>
              {savingsRate}%
            </div>
          </div>

          <div style={{ width: '100%', height: 5, backgroundColor: 'var(--bg-card-subtle)', borderRadius: 3, marginTop: 10, overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(100, savingsRate)}%`, height: '100%', backgroundColor: '#10B981', borderRadius: 3 }} />
          </div>
        </div>
      </div>

      {/* 2. Middle Section (Main Trend Chart + Budget Health) */}
      <div className="grid-main-side">
        {/* Left: 6-Month Cash Flow Trend */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Cash Flow Overview
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                Monthly spending volume trajectory
              </p>
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-card-subtle)',
                padding: '3px 8px',
                borderRadius: 6
              }}
            >
              {formatMonthDisplay(activeMonth)}
            </span>
          </div>

          {monthlyTrend.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 13 }}>
              No transaction history recorded yet.
            </div>
          ) : (
            <SpendingBarChart monthlyTrend={monthlyTrend} activeMonthKey={activeMonth} height={150} />
          )}
        </div>

        {/* Right: Category Distribution */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
              Spending by Category
            </h2>
            {onNavigateTab && (
              <button
                onClick={() => onNavigateTab('insights')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
              >
                Insights &gt;
              </button>
            )}
          </div>

          {categoryBreakdown.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-muted)', fontSize: 13 }}>
              No categorized expenses for this month.
            </div>
          ) : (
            <CategoryBreakdown categories={categoryBreakdown.slice(0, 4)} />
          )}
        </div>
      </div>

      {/* 3. Bottom Section: Recent Transactions */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
              Recent Transactions
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              Latest transactions recorded
            </p>
          </div>

          <button
            onClick={onSeeAllTransactions}
            className="btn-secondary"
            style={{ height: 34, padding: '0 12px', fontSize: 12 }}
          >
            <span>View All</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            No recent transactions found. Click "+ Add Transaction" to record your first entry.
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date & Time</th>
                  <th>Payment Method</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.slice(0, 6).map((tx) => {
                  const isIncome = tx.type === 'income';
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => onSelectTransaction(tx)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <CategoryIcon
                            icon={tx.category?.icon}
                            name={tx.title}
                            color={tx.category?.color || (isIncome ? '#10B981' : '#64748B')}
                            size={18}
                          />
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>{tx.title}</div>
                            {tx.notes && (
                              <div style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {tx.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: 6,
                            backgroundColor: 'var(--bg-card-subtle)',
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {tx.category?.name || (isIncome ? 'Income' : 'Expense')}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {tx.date}
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {tx.paymentMethod || 'UPI'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 800, fontSize: 14, color: isIncome ? 'var(--accent-income)' : 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                        {isIncome ? '+' : '-'}{format(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
