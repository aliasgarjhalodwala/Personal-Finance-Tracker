import React, { useState } from 'react';
import {
  ChevronDown,
  TrendingUp
} from 'lucide-react';
import { InsightsData } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { SpendingBarChart } from '../components/reports/SpendingBarChart';
import { CategoryBreakdown } from '../components/reports/CategoryBreakdown';
import { formatMonthDisplay, getRecentMonths } from '../utils/date';

interface InsightsScreenProps {
  insights: InsightsData | null;
  activeMonth: string; // YYYY-MM
  onMonthChange: (m: string) => void;
  onOpenSearch: () => void;
  isLoading?: boolean;
}

export const InsightsScreen: React.FC<InsightsScreenProps> = ({
  insights,
  activeMonth,
  onMonthChange,
  isLoading
}) => {
  const { format } = useCurrency();
  const [activeTab, setActiveTab] = useState<'spending' | 'income' | 'net_worth'>('spending');

  const monthOptions = getRecentMonths(6);

  const totalSpending = insights?.totalExpenses ?? 0;
  const totalIncome = insights?.totalIncome ?? 0;
  const netWorth = insights?.availableBalance ?? 0;
  const spendingChange = insights?.spendingChangePercentage ?? 0;
  const avgDaily = insights?.avgDailySpending ?? 0;
  const savingsRate = insights?.savingsRate ?? 0;

  const monthlyTrend = insights?.monthlyTrend || [];
  const categoryBreakdown = insights?.categoryBreakdown || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header & Month Selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            Financial Insights
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            Statistical analytics and cash flow trends
          </p>
        </div>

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
      </div>

      {/* Segmented Metric Switcher */}
      <div
        style={{
          display: 'flex',
          backgroundColor: 'var(--bg-input)',
          borderRadius: 'var(--radius-md)',
          padding: 3,
          maxWidth: 400
        }}
      >
        <button
          onClick={() => setActiveTab('spending')}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 8,
            border: 'none',
            backgroundColor: activeTab === 'spending' ? 'var(--bg-card)' : 'transparent',
            color: activeTab === 'spending' ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
            boxShadow: activeTab === 'spending' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          Spending
        </button>
        <button
          onClick={() => setActiveTab('income')}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 8,
            border: 'none',
            backgroundColor: activeTab === 'income' ? 'var(--bg-card)' : 'transparent',
            color: activeTab === 'income' ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
            boxShadow: activeTab === 'income' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          Income
        </button>
        <button
          onClick={() => setActiveTab('net_worth')}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 8,
            border: 'none',
            backgroundColor: activeTab === 'net_worth' ? 'var(--bg-card)' : 'transparent',
            color: activeTab === 'net_worth' ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontWeight: 700,
            fontSize: 12,
            cursor: 'pointer',
            boxShadow: activeTab === 'net_worth' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          Net Cash Flow
        </button>
      </div>

      {/* KPI 4-Card Row */}
      <div className="grid-4">
        <div className="card" style={{ padding: '16px' }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
            {activeTab === 'spending' ? 'Total Expenditures' : activeTab === 'income' ? 'Total Inflow' : 'Net Surplus'}
          </span>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginTop: 6 }}>
            {format(activeTab === 'spending' ? totalSpending : activeTab === 'income' ? totalIncome : netWorth)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 500 }}>
            Current billing period
          </div>
        </div>

        <div className="card" style={{ padding: '16px' }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
            Monthly Variance
          </span>
          <div style={{ fontSize: 22, fontWeight: 800, color: spendingChange <= 0 ? '#10B981' : '#EF4444', marginTop: 6 }}>
            {spendingChange <= 0 ? '↓' : '↑'} {Math.abs(spendingChange)}%
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 500 }}>
            Month-on-month trend
          </div>
        </div>

        <div className="card" style={{ padding: '16px' }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
            Daily Average
          </span>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginTop: 6 }}>
            {format(avgDaily)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 500 }}>
            Per calendar day
          </div>
        </div>

        <div className="card" style={{ padding: '16px' }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
            Savings Rate
          </span>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#10B981', marginTop: 6 }}>
            {savingsRate}%
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 500 }}>
            Income retained
          </div>
        </div>
      </div>

      {/* Main Analysis Grid */}
      <div className="grid-main-side">
        {/* Left: Cash Flow Trend Chart */}
        <div className="card" style={{ padding: '20px' }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, margin: '0 0 16px 0', color: 'var(--text-primary)' }}>
            Historical Inflow & Spending
          </h2>

          {monthlyTrend.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 13 }}>
              No historical data available yet.
            </div>
          ) : (
            <SpendingBarChart monthlyTrend={monthlyTrend} activeMonthKey={activeMonth} height={160} />
          )}
        </div>

        {/* Right: Category Distribution */}
        <div className="card" style={{ padding: '20px' }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, margin: '0 0 16px 0', color: 'var(--text-primary)' }}>
            {activeTab === 'spending' ? 'Category Spending Breakdown' : 'Income Allocation'}
          </h2>

          {categoryBreakdown.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 13 }}>
              No transactions recorded for this month.
            </div>
          ) : (
            <CategoryBreakdown
              categories={activeTab === 'spending' ? categoryBreakdown : (insights?.incomeBreakdown || [])}
            />
          )}
        </div>
      </div>
    </div>
  );
};
