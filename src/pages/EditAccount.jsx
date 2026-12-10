
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  updateProfile,
  uploadProfilePicture,
  getProfilePictureUrl,
} from '../services/api.js';
import Modal from '../components/Modal.jsx';

export default function EditAccount() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { user, updateCustomerAvatar, updateCustomerProfile } = useAuth();

  const identityId = user?.id ?? user?.userId ?? user?.customerId ?? 'current';
  const profileStorageKey = `aquatrack_profile_${identityId}`;

  const [photoUrl, setPhotoUrl] = useState(
    user?.avatarUrl ||
    user?.profilePicture ||
    user?.photoUrl ||
    (user?.profilePicturePath
      ? getProfilePictureUrl(user.profilePicturePath)
      : null)
  );

  const [form, setForm] = useState({
    customerId: user?.customerId || 'AT-8B421',
    fullName: user?.fullName || user?.name || '',
    mobileNumber: user?.mobileNumber || user?.phoneNumber || '',
    email: user?.email || '',
    barangay: user?.barangay || '',
    municipality: user?.municipality || '',
    province: user?.province || '',
    additionalNotes: user?.additionalNotes || '',
  });

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(profileStorageKey);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...parsed }));
      } catch {
        // Ignore invalid stored profile data.
      }
    }
  }, [profileStorageKey]);

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError('');

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must not exceed 5 MB.');
      event.target.value = '';
      return;
    }

    const temporaryPreview = URL.createObjectURL(file);
    setPhotoUrl(temporaryPreview);
    setUploading(true);

    try {
      const result = await uploadProfilePicture(file);

      if (!result?.profilePicturePath) {
        throw new Error('The server did not return the uploaded image path.');
      }

      const uploadedPhotoUrl = getProfilePictureUrl(
        result.profilePicturePath
      );

      setPhotoUrl(uploadedPhotoUrl);
      updateCustomerAvatar?.(uploadedPhotoUrl);

      localStorage.setItem(
        profileStorageKey,
        JSON.stringify({
          ...form,
          photoUrl: uploadedPhotoUrl,
          avatarUrl: uploadedPhotoUrl,
          profilePicture: uploadedPhotoUrl,
        })
      );
    } catch (err) {
      setError(err.message || 'Failed to upload profile picture.');
      setPhotoUrl(
        user?.avatarUrl ||
        user?.profilePicture ||
        user?.photoUrl ||
        null
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);

    try {
      await updateProfile(user?.email || '', form);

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
        JSON.stringify({
          ...form,
          photoUrl,
          avatarUrl: photoUrl,
          profilePicture: photoUrl,
        })
      );

      setShowModal(true);
    } catch (err) {
      setError(err.message || 'Failed to save profile information.');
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
              <img
                className="edit-avatar-img"
                src={photoUrl}
                alt="Profile"
              />
            ) : (
              <div className="edit-avatar-circle">
                <Icon name="user" size={48} color="#0b6e99" />
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="edit-photo-input"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
              disabled={uploading}
            />

            <button
              type="button"
              className="edit-change-photo"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Change photo'}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            style={{
              color: '#dc2626',
              fontSize: 13,
              textAlign: 'center',
              margin: '10px 16px',
            }}
          >
            {error}
          </p>
        )}

        <form
          className="edit-form-card"
          onSubmit={(event) => event.preventDefault()}
        >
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
              onChange={(e) =>
                setForm({ ...form, fullName: e.target.value })
              }
            />
          </div>

          <div className="edit-field">
            <label className="edit-label">Mobile number</label>
            <input
              className="edit-input"
              type="tel"
              value={form.mobileNumber}
              onChange={(e) =>
                setForm({ ...form, mobileNumber: e.target.value })
              }
            />
          </div>

          <div className="edit-field">
            <label className="edit-label">Email</label>
            <input
              className="edit-input"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          <div className="edit-field">
            <label className="edit-label">Barangay</label>
            <input
              className="edit-input"
              value={form.barangay}
              onChange={(e) =>
                setForm({ ...form, barangay: e.target.value })
              }
            />
          </div>

          <div className="edit-field-row">
            <div className="edit-field">
              <label className="edit-label">Municipality</label>
              <input
                className="edit-input"
                value={form.municipality}
                onChange={(e) =>
                  setForm({ ...form, municipality: e.target.value })
                }
              />
            </div>

            <div className="edit-field">
              <label className="edit-label">Province</label>
              <input
                className="edit-input"
                value={form.province}
                onChange={(e) =>
                  setForm({ ...form, province: e.target.value })
                }
              />
            </div>
          </div>

          <div className="edit-field">
            <label className="edit-label">Additional notes</label>
            <input
              className="edit-input"
              value={form.additionalNotes}
              onChange={(e) =>
                setForm({ ...form, additionalNotes: e.target.value })
              }
            />
          </div>
        </form>

        <div className="edit-actions">
          <button
            className="edit-btn-cancel"
            onClick={() => navigate('/profile')}
            disabled={saving || uploading}
          >
            Cancel
          </button>

          <button
            className="edit-btn-save"
            onClick={handleSave}
            disabled={saving || uploading}
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>

        {showModal && (
          <Modal
            title="Account Updated"
            buttonLabel="OK"
            overlayClassName="account-updated-overlay"
            cardClassName="account-updated-modal"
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
