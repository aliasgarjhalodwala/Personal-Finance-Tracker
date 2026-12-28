import React, { useState } from 'react';
import { TrendingUp, Wallet, BarChart3, PiggyBank, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { InsightsData } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { SpendingBarChart } from '../components/reports/SpendingBarChart';
import { CategoryBreakdown } from '../components/reports/CategoryBreakdown';
import { formatMonthDisplay, getRecentMonths } from '../utils/date';

interface InsightsScreenProps {
  insights: InsightsData | null;
  activeMonth: string;
  onMonthChange: (m: string) => void;
  onOpenSearch: () => void;
  isLoading?: boolean;
}

export const InsightsScreen: React.FC<InsightsScreenProps> = ({
  insights,
  activeMonth,
  onMonthChange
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
    <div className="page">
      <div className="page-head">
        <div className="page-head-main">
          <div className="eyebrow">Analytics</div>
          <h1 className="page-title">Insights</h1>
          <p className="page-subtitle">Patterns, not spreadsheets. See how your money moves across the month.</p>
        </div>

        <div className="head-actions">
          <select
            className="select-control"
            style={{ width: 172 }}
            value={activeMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            aria-label="Insights month"
          >
            {monthOptions.map((m) => (
              <option key={m} value={m}>{formatMonthDisplay(m)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="segmented" style={{ width: '100%', maxWidth: 420 }}>
        <button
          className={`segmented-btn ${activeTab === 'spending' ? 'active' : ''}`}
          onClick={() => setActiveTab('spending')}
        >
          Spending
        </button>
        <button
          className={`segmented-btn ${activeTab === 'income' ? 'active' : ''}`}
          onClick={() => setActiveTab('income')}
        >
          Income
        </button>
        <button
          className={`segmented-btn ${activeTab === 'net_worth' ? 'active' : ''}`}
          onClick={() => setActiveTab('net_worth')}
        >
          Net cash flow
        </button>
      </div>

      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">
              {activeTab === 'spending' ? 'Total spent' : activeTab === 'income' ? 'Total inflow' : 'Net surplus'}
            </span>
            <span className="stat-icon expense">
              {activeTab === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
            </span>
          </div>
          <div className="stat-value">
            {format(activeTab === 'spending' ? totalSpending : activeTab === 'income' ? totalIncome : netWorth)}
          </div>
          <div className="stat-foot"><span>{formatMonthDisplay(activeMonth)}</span></div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Monthly variance</span>
            <span className={`stat-icon ${spendingChange <= 0 ? 'income' : 'expense'}`}>
              <TrendingUp size={14} />
            </span>
          </div>
          <div className={`stat-value ${spendingChange <= 0 ? 'positive' : 'negative'}`}>
            {spendingChange <= 0 ? '↓' : '↑'} {Math.abs(spendingChange)}%
          </div>
          <div className="stat-foot"><span>Month-on-month spending</span></div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Daily average</span>
            <span className="stat-icon budget"><BarChart3 size={14} /></span>
          </div>
          <div className="stat-value">{format(avgDaily)}</div>
          <div className="stat-foot"><span>Per calendar day</span></div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Savings rate</span>
            <span className="stat-icon savings"><PiggyBank size={14} /></span>
          </div>
          <div className="stat-value positive">{savingsRate}%</div>
          <div className="stat-progress">
            <span style={{ width: `${Math.min(100, Math.max(0, savingsRate))}%`, background: 'var(--accent-info)' }} />
          </div>
        </div>
      </div>

      <div className="grid-main-side">
        <div className="card section-card">
          <div className="section-head">
            <div>
              <h2 className="section-title">Inflow & spending</h2>
              <p className="section-sub">Your six-month cash flow history</p>
            </div>
            <span className="chip chip-neutral"><Wallet size={12} /> {formatMonthDisplay(activeMonth)}</span>
          </div>

          {monthlyTrend.length === 0 ? (
            <div className="empty-note">No historical data available yet.</div>
          ) : (
            <SpendingBarChart monthlyTrend={monthlyTrend} activeMonthKey={activeMonth} height={190} />
          )}
        </div>

        <div className="card section-card">
          <div className="section-head">
            <div>
              <h2 className="section-title">
                {activeTab === 'income' ? 'Income sources' : 'Category breakdown'}
              </h2>
              <p className="section-sub">Share of total this month</p>
            </div>
          </div>

          {(activeTab === 'spending' ? categoryBreakdown : insights?.incomeBreakdown || []).length === 0 ? (
            <div className="empty-note">No transactions recorded for this month.</div>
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
