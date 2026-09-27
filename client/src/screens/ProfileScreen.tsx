import React, { useState } from 'react';
import {
  User as UserIcon,
  DollarSign,
  Moon,
  Sun,
  Bell,
  Lock,
  Download,
  Database,
  LogOut,
  ChevronRight,
  ShieldCheck,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { ExportModal } from '../components/profile/ExportModal';

export const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 900 }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
          Profile & Settings
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
          Manage your account information, preferences, and data exports
        </p>
      </div>

      {/* User Information Banner Card */}
      <div
        className="card card-interactive"
        onClick={() => setShowEditProfile(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px',
          cursor: 'pointer'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: 'var(--primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 800,
              overflow: 'hidden',
              flexShrink: 0
            }}
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span>{user?.name?.charAt(0) || 'U'}</span>
            )}
          </div>

          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
              {user?.name || 'Ali'}
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 2 }}>
              {user?.email || 'ali@example.com'}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#10B981',
                  backgroundColor: 'var(--accent-income-bg)',
                  padding: '2px 8px',
                  borderRadius: 6
                }}
              >
                Personal Pro Account
              </span>
            </div>
          </div>
        </div>

        <button
          className="btn-secondary"
          onClick={(e) => {
            e.stopPropagation();
            setShowEditProfile(true);
          }}
          style={{ height: 38, fontSize: 13 }}
        >
          Edit Profile
        </button>
      </div>

      {/* Settings Grid */}
      <div className="grid-2">
        {/* Left Column: Preferences */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
            System Preferences
          </span>

          <div className="card" style={{ padding: '6px 20px' }}>
            {/* Currency Selector */}
            <div
              onClick={() => setShowEditProfile(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0',
                borderBottom: '1px solid var(--border-subtle)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>
                <DollarSign size={18} style={{ color: 'var(--text-secondary)' }} />
                <span>Base Currency</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 700 }}>
                <span>₹ {user?.currency || 'INR'}</span>
                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Theme Toggle */}
            <div
              onClick={toggleTheme}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0',
                borderBottom: '1px solid var(--border-subtle)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>
                {theme === 'dark' ? <Moon size={18} style={{ color: '#818CF8' }} /> : <Sun size={18} style={{ color: '#F59E0B' }} />}
                <span>Appearance</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 700 }}>
                <span style={{ textTransform: 'capitalize' }}>{theme} Mode</span>
                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Notification Alerts */}
            <div
              onClick={() => setShowEditProfile(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>
                <Bell size={18} style={{ color: 'var(--text-secondary)' }} />
                <span>Budget Warnings</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 700 }}>
                <span>{user?.notificationsEnabled !== false ? 'Enabled' : 'Disabled'}</span>
                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Security & Storage */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
            Security & Data
          </span>

          <div className="card" style={{ padding: '6px 20px' }}>
            {/* Password Management */}
            <div
              onClick={() => setShowChangePassword(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0',
                borderBottom: '1px solid var(--border-subtle)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>
                <Lock size={18} style={{ color: 'var(--text-secondary)' }} />
                <span>Change Password</span>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
            </div>

            {/* Export Statements */}
            <div
              onClick={() => setShowExportModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0',
                borderBottom: '1px solid var(--border-subtle)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>
                <Download size={18} style={{ color: 'var(--text-secondary)' }} />
                <span>Export CSV & PDF Statement</span>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
            </div>

            {/* Data Protection Status */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 0'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>
                <ShieldCheck size={18} style={{ color: '#10B981' }} />
                <span>Financial Data Encryption</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#10B981' }}>Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Logout Action Button */}
      <div style={{ paddingTop: 8 }}>
        <button
          onClick={logout}
          style={{
            height: 48,
            padding: '0 24px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid #FCA5A5',
            backgroundColor: '#FEF2F2',
            color: '#DC2626',
            fontSize: 14,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer'
          }}
        >
          <LogOut size={16} />
          <span>Sign Out of Account</span>
        </button>
      </div>

      {/* Sub-modals */}
      {showEditProfile && <EditProfileModal onClose={() => setShowEditProfile(false)} />}
      {showChangePassword && <ChangePasswordModal onClose={() => setShowChangePassword(false)} />}
      {showExportModal && <ExportModal onClose={() => setShowExportModal(false)} />}
    </div>
  );
};
