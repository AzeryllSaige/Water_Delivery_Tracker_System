import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { updatePassword } from '../services/api.js';
import Modal from '../components/Modal.jsx';

const fields = [
  { key: 'currentPassword', label: 'Current password' },
  { key: 'newPassword', label: 'New password' },
  { key: 'confirmPassword', label: 'Confirm new password' },
];

export default function ChangePassword() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState({ currentPassword: false, newPassword: false, confirmPassword: false });
  const [isValid, setIsValid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showPasswordUpdated, setShowPasswordUpdated] = useState(false);

  // rule checks
  const ruleLength = newPassword.length >= 8;
  const ruleUpperNumber = /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword);
  const ruleDifferent = newPassword.length > 0 && newPassword !== currentPassword;
  const ruleMatch = newPassword.length > 0 && newPassword === confirmPassword;

  useEffect(() => {
    setIsValid(ruleLength && ruleUpperNumber && ruleDifferent && ruleMatch);
  }, [ruleLength, ruleUpperNumber, ruleDifferent, ruleMatch]);

  const valueFor = { currentPassword, newPassword, confirmPassword };

  const setField = (key, value) => {
    if (key === 'currentPassword') setCurrentPassword(value);
    if (key === 'newPassword') setNewPassword(value);
    if (key === 'confirmPassword') setConfirmPassword(value);
  };

  const handleUpdate = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    setError('');
    try {
      await updatePassword(user?.email || '', currentPassword, newPassword);
      setShowPasswordUpdated(true);
    } catch (err) {
      setError(err.message || 'Could not update password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="screen with-nav profile-screen">
      <div className="edit-header">
        <button
          className="edit-back-btn"
          onClick={() => navigate('/profile')}
          aria-label="Back"
        >
          <Icon name="arrow-left" size={18} color="#0b6e99" />
        </button>
        <h1 className="edit-header-title">Change Password</h1>
      </div>

      <div className="edit-scroll-content">
        <form className="edit-form-card" onSubmit={(e) => e.preventDefault()}>
          {fields.map((f) => (
            <div className="edit-field" key={f.key}>
              <label className="edit-label">{f.label}</label>
              <div className="password-input-wrap">
                <input
                  className="edit-input password-field"
                  type={visible[f.key] ? 'text' : 'password'}
                  value={valueFor[f.key]}
                  onChange={(e) => setField(f.key, e.target.value)}
                  autoComplete={f.key === 'currentPassword' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="password-eye"
                  onClick={() => setVisible((prev) => ({ ...prev, [f.key]: !prev[f.key] }))}
                  aria-label={visible[f.key] ? 'Hide password' : 'Show password'}
                >
                  <Icon name={visible[f.key] ? 'eye-off' : 'eye'} size={18} color="#6b758c" />
                </button>
              </div>
            </div>
          ))}

          <div className="password-rules">
            <div className={`rule-item ${ruleLength ? 'ok' : ''}`}>
              <div className="rule-icon">{ruleLength ? '✓' : '!'}</div>
              <div className="rule-text">At least 8 characters</div>
            </div>
            <div className={`rule-item ${ruleUpperNumber ? 'ok' : ''}`}>
              <div className="rule-icon">{ruleUpperNumber ? '✓' : '!'}</div>
              <div className="rule-text">One uppercase letter and one number</div>
            </div>
            <div className={`rule-item ${ruleDifferent ? 'ok' : ''}`}>
              <div className="rule-icon">{ruleDifferent ? '✓' : '!'}</div>
              <div className="rule-text">Different from your current password</div>
            </div>
            <div className={`rule-item ${ruleMatch ? 'ok' : ''}`}>
              <div className="rule-icon">{ruleMatch ? '✓' : '!'}</div>
              <div className="rule-text">Both new passwords match</div>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="edit-actions">
            <button type="button" className="edit-btn-cancel" onClick={() => navigate('/profile')}>
              Cancel
            </button>
            <button
              type="button"
              className="edit-btn-update"
              onClick={handleUpdate}
              disabled={!isValid || saving}
            >
              {saving ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>

      {showPasswordUpdated && (
        <Modal
          title="Password Updated"
          buttonLabel="OK"
          onClose={() => {
            setShowPasswordUpdated(false);
            navigate('/profile');
          }}
        >
          Your password has been changed successfully.
        </Modal>
      )}
    </div>
  );
}
