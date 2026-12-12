import { useEffect, useState } from 'react';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [activeModal, setActiveModal] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await apiRequest('/api/users/me');
        setProfile({
          name: data.user.name || '',
          email: data.user.email || '',
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const closeModal = () => {
    setActiveModal('');
    setMessage('');
    setError('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleProfileUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const data = await apiRequest('/api/users/me', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });

      updateUser({ ...user, ...data.user });
      setProfile({
        name: data.user.name,
        email: data.user.email,
      });

      setMessage('Personal information updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setSaving(true);

    try {
      const data = await apiRequest('/api/users/me/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      setMessage(data.message || 'Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-page">Loading settings...</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <p className="profile-eyebrow">ACCOUNT SETTINGS</p>
        <h1>Profile & Settings</h1>
        <p>Manage your personal information and account security.</p>
      </div>

      <div className="profile-user-header">
        <div className="profile-avatar">
          {(profile.name || 'U').charAt(0).toUpperCase()}
        </div>
        <div>
          <h2>{profile.name}</h2>
          <p>{profile.email}</p>
        </div>
      </div>

      <div className="profile-settings-list">
        <button
          type="button"
          className="profile-setting-item"
          onClick={() => {
            setMessage('');
            setError('');
            setActiveModal('personal');
          }}
        >
          <span className="profile-setting-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
                </span>
          <span className="profile-setting-content">
            <strong>Personal information</strong>
            <small>Update your name and email address.</small>
          </span>
          <span className="profile-setting-arrow">›</span>
        </button>

        <button
          type="button"
          className="profile-setting-item"
          onClick={() => {
            setMessage('');
            setError('');
            setActiveModal('password');
          }}
        >
          <span className="profile-setting-icon">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
</span>
          <span className="profile-setting-content">
            <strong>Change password</strong>
            <small>
              Update your account password. Other devices get signed out.
            </small>
          </span>
          <span className="profile-setting-arrow">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 18 6-6-6-6" />
  </svg>
</span>
        </button>
      </div>

      {activeModal && (
        <div
          className="profile-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="profile-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="profile-modal-close"
              onClick={closeModal}
              aria-label="Close"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
  strokeWidth="1.8" strokeLinecap="round">
  <path d="M18 6 6 18M6 6l12 12" />
</svg>
            </button>

            {activeModal === 'personal' ? (
              <>
                <h2>Edit personal information</h2>
                <p className="profile-modal-description">
                  Update your account details below.
                </p>

                <form onSubmit={handleProfileUpdate}>
                  <div className="profile-field">
                    <label htmlFor="profile-name">Full name</label>
                    <input
                      id="profile-name"
                      value={profile.name}
                      onChange={(event) =>
                        setProfile({ ...profile, name: event.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-email">Email</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      onChange={(event) =>
                        setProfile({ ...profile, email: event.target.value })
                      }
                      required
                    />
                  </div>

                  {message && <p className="profile-success">{message}</p>}
                  {error && <p className="profile-error">{error}</p>}

                  <div className="profile-modal-actions">
                    <button type="submit" disabled={saving}>
                      {saving ? 'Saving...' : 'Save changes'}
                    </button>
                    <button type="button" onClick={closeModal}>
                      Cancel
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h2>Change account password</h2>
                <p className="profile-modal-description">
                  Enter your email and old password. This signs you out of all
                  your other devices.
                </p>

                <form onSubmit={handlePasswordChange}>
                  <div className="profile-field">
                    <label htmlFor="password-email">Email</label>
                    <input
                      id="password-email"
                      type="email"
                      value={profile.email}
                      readOnly
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="old-password">Old password</label>
                    <input
                      id="old-password"
                      type="password"
                      value={currentPassword}
                      onChange={(event) =>
                        setCurrentPassword(event.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="new-password">New password</label>
                    <input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(event) =>
                        setNewPassword(event.target.value)
                      }
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="confirm-password">
                      Confirm new password
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      minLength={8}
                      required
                    />
                  </div>

                  {message && <p className="profile-success">{message}</p>}
                  {error && <p className="profile-error">{error}</p>}

                  <div className="profile-modal-actions">
                    <button type="submit" disabled={saving}>
                      {saving ? 'Updating...' : 'Change password'}
                    </button>
                    <button type="button" onClick={closeModal}>
                      Cancel
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
