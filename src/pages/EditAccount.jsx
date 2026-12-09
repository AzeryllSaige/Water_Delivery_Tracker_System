import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { updateProfile } from '../services/api.js';
import Modal from '../components/Modal.jsx';

const fields = ['fullName', 'mobileNumber', 'email', 'barangay', 'municipality', 'province', 'additionalNotes'];

export default function EditAccount() {
  const navigate = useNavigate();
  const { user, updateCustomerAvatar, updateCustomerProfile } = useAuth();
  const identityId = user?.id ?? user?.userId ?? user?.customerId ?? 'current';
  const profileStorageKey = `aquatrack_profile_${identityId}`;
  const [photoUrl, setPhotoUrl] = useState(
    user?.avatarUrl || user?.profilePicture || user?.photoUrl || null
  );
  const [form, setForm] = useState({
    customerId: user?.customerId || 'AT-8B421',
    fullName: user?.fullName || '',
    mobileNumber: user?.mobileNumber || '',
    email: user?.email || '',
    barangay: user?.barangay || '',
    municipality: user?.municipality || '',
    province: user?.province || '',
    additionalNotes: user?.additionalNotes || '',
  });
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(profileStorageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...parsed }));
        if (parsed.photoUrl) setPhotoUrl(parsed.photoUrl);
      } catch { /* ignore */ }
    }
  }, [profileStorageKey]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhotoUrl(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(user?.email || '', { ...form, photoUrl });
      updateCustomerAvatar?.(photoUrl);
      updateCustomerProfile?.({
        fullName: form.fullName,
        phoneNumber: form.mobileNumber,
        address: [
          form.barangay,
          form.municipality,
          form.province,
          form.additionalNotes,
        ].filter(Boolean).join(', '),
      });
      localStorage.setItem(
        profileStorageKey,
        JSON.stringify({ ...form, photoUrl, avatarUrl: photoUrl, profilePicture: photoUrl })
      );
      setShowModal(true);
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
        <h1 className="edit-header-title">Edit Account</h1>
      </div>

      <div className="edit-scroll-content">
        <div className="edit-avatar-section">
          <div className="edit-avatar-wrapper">
            {photoUrl ? (
              <img className="edit-avatar-img" src={photoUrl} alt="Profile" />
            ) : (
              <div className="edit-avatar-circle">
                <Icon name="user" size={48} color="#0b6e99" />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="edit-photo-input"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
            <button
              className="edit-change-photo"
              onClick={() => document.querySelector('.edit-photo-input')?.click()}
            >
              Change photo
            </button>
          </div>
        </div>

        <form className="edit-form-card" onSubmit={(e) => e.preventDefault()}>
          <div className="edit-field">
            <label className="edit-label">Customer ID</label>
            <input
              className="edit-input edit-input-disabled"
              value={form.customerId}
              readOnly
              disabled
            />
          </div>
          <div className="edit-field">
            <label className="edit-label">Full name</label>
            <input
              className="edit-input"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="edit-field">
            <label className="edit-label">Mobile number</label>
            <input
              className="edit-input"
              type="tel"
              value={form.mobileNumber}
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
            />
          </div>
          <div className="edit-field">
            <label className="edit-label">Email</label>
            <input
              className="edit-input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="edit-field">
            <label className="edit-label">Barangay</label>
            <input
              className="edit-input"
              value={form.barangay}
              onChange={(e) => setForm({ ...form, barangay: e.target.value })}
            />
          </div>
          <div className="edit-field-row">
            <div className="edit-field">
              <label className="edit-label">Municipality</label>
              <input
                className="edit-input"
                value={form.municipality}
                onChange={(e) => setForm({ ...form, municipality: e.target.value })}
              />
            </div>
            <div className="edit-field">
              <label className="edit-label">Province</label>
              <input
                className="edit-input"
                value={form.province}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
              />
            </div>
          </div>
          <div className="edit-field">
            <label className="edit-label">Additional notes</label>
            <input
              className="edit-input"
              value={form.additionalNotes}
              onChange={(e) => setForm({ ...form, additionalNotes: e.target.value })}
            />
          </div>
        </form>

        <div className="edit-actions">
          <button className="edit-btn-cancel" onClick={() => navigate('/profile')}>
            Cancel
          </button>
          <button className="edit-btn-save" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>

        {showModal && (
          <Modal
            title="Account Updated"
            buttonLabel="OK"
            onClose={() => {
              setShowModal(false);
              navigate('/profile');
            }}
          >
            Your profile information has been saved successfully.
          </Modal>
        )}
      </div>
    </div>
  );
}
