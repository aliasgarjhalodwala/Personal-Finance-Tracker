import React, { useState } from 'react';
import {
  DollarSign,
  Moon,
  Sun,
  Bell,
  Lock,
  Download,
  LogOut,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { ExportModal } from '../components/profile/ExportModal';

export const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  return (
    <div className="page profile-wrap">
      <div className="page-head">
        <div className="page-head-main">
          <div className="eyebrow">Account</div>
          <h1 className="page-title">Profile & settings</h1>
          <p className="page-subtitle">Manage your identity, preferences and the way your data leaves this workspace.</p>
        </div>
      </div>

      <div className="card profile-banner">
        <div className="profile-banner-main" onClick={() => setShowEditProfile(true)}>
          <div className="avatar avatar-lg">
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
            )}
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="profile-name">{user?.name || 'Your profile'}</div>
            <div className="profile-email">{user?.email || ''}</div>
            <div className="profile-badge">
              <span className="chip chip-accent">Personal workspace</span>
            </div>
          </div>
        </div>

        <button
          className="btn-secondary btn-sm"
          onClick={(e) => {
            e.stopPropagation();
            setShowEditProfile(true);
          }}
        >
          Edit profile
        </button>
      </div>

      <div className="grid-2">
        <div>
          <div className="settings-label">Preferences</div>
          <div className="card settings-group">
            <button className="settings-row" onClick={() => setShowEditProfile(true)}>
              <span className="settings-row-left">
                <span className="settings-row-icon"><DollarSign size={15} /></span>
                <span>Base currency</span>
              </span>
              <span className="settings-row-right">
                <span>₹ {user?.currency || 'INR'}</span>
                <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
              </span>
            </button>

            <button className="settings-row" onClick={toggleTheme}>
              <span className="settings-row-left">
                <span className="settings-row-icon">
                  {resolvedTheme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
                </span>
                <span>Appearance</span>
              </span>
              <span className="settings-row-right">
                <span style={{ textTransform: 'capitalize' }}>{resolvedTheme} mode</span>
                <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
              </span>
            </button>

            <button className="settings-row" onClick={() => setShowEditProfile(true)}>
              <span className="settings-row-left">
                <span className="settings-row-icon"><Bell size={15} /></span>
                <span>Budget warnings</span>
              </span>
              <span className="settings-row-right">
                <span
                  className={`chip ${user?.notificationsEnabled !== false ? 'chip-income' : 'chip-neutral'}`}
                >
                  {user?.notificationsEnabled !== false ? 'Enabled' : 'Disabled'}
                </span>
                <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
              </span>
            </button>
          </div>
        </div>

        <div>
          <div className="settings-label">Security & data</div>
          <div className="card settings-group">
            <button className="settings-row" onClick={() => setShowChangePassword(true)}>
              <span className="settings-row-left">
                <span className="settings-row-icon"><Lock size={15} /></span>
                <span>Change password</span>
              </span>
              <span className="settings-row-right">
                <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
              </span>
            </button>

            <button className="settings-row" onClick={() => setShowExportModal(true)}>
              <span className="settings-row-left">
                <span className="settings-row-icon"><Download size={15} /></span>
                <span>Export CSV & PDF statements</span>
              </span>
              <span className="settings-row-right">
                <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
              </span>
            </button>

            <div className="settings-row" style={{ cursor: 'default' }}>
              <span className="settings-row-left">
                <span className="settings-row-icon" style={{ color: 'var(--accent-income)', background: 'var(--accent-income-bg)' }}>
                  <ShieldCheck size={15} />
                </span>
                <span>Financial data protection</span>
              </span>
              <span className="settings-row-right">
                <span className="chip chip-income">Active</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <button className="btn-danger profile-logout" onClick={logout}>
        <LogOut size={15} />
        <span>Sign out of account</span>
      </button>

      {showEditProfile && <EditProfileModal onClose={() => setShowEditProfile(false)} />}
      {showChangePassword && <ChangePasswordModal onClose={() => setShowChangePassword(false)} />}
      {showExportModal && <ExportModal onClose={() => setShowExportModal(false)} />}
    </div>
  );
};
