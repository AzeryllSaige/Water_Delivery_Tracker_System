
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import StatusBar from '../components/StatusBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  compressProfilePicture,
  updateProfile,
  uploadProfilePicture,
  getProfilePictureUrl,
} from '../services/api.js';
import Modal from '../components/Modal.jsx';
import './ProfilePhotoUploadFeedback.css';

const summaryFields = [
  ['fullName', 'Full Name'],
  ['mobileNumber', 'Mobile Number'],
  ['email', 'Email Address'],
  ['barangay', 'Barangay'],
  ['municipality', 'Municipality'],
  ['province', 'Province'],
  ['additionalNotes', 'Additional Notes'],
  ['profilePhoto', 'Profile Photo'],
];

function CustomerEditField({ icon, label, value, onChange, type = 'text', disabled = false }) {
  return (
    <div className="input-field">
      <div className="input-icon">
        <Icon name={icon} size={21} color="#6b758c" />
      </div>
      <div className="input-content">
        <label className="input-label">{label}</label>
        <input
          className="input-value"
          type={type}
          value={value}
          onChange={onChange}
          readOnly={disabled}
          disabled={disabled}
        />
      </div>
    </div>
  );
}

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
  const originalForm = useRef(form);
  const originalPhoto = useRef(photoUrl || '');

  const [showModal, setShowModal] = useState(false);
  const [savedSummary, setSavedSummary] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [photoSuccess, setPhotoSuccess] = useState('');
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);

  useEffect(() => {
    let loadedForm = { ...form };
    originalPhoto.current = photoUrl || '';
    const saved = localStorage.getItem(profileStorageKey);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        loadedForm = { ...loadedForm, ...parsed };
        setForm(loadedForm);
        const savedPhoto =
          parsed.photoUrl || parsed.avatarUrl || parsed.profilePicture || '';
        if (savedPhoto) {
          setPhotoUrl(savedPhoto);
          originalPhoto.current = savedPhoto;
        }
      } catch {
        // Ignore invalid stored profile data.
      }
    }
    originalForm.current = loadedForm;
  }, [profileStorageKey]);

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError('');
    setPhotoSuccess('');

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

    setUploading(true);

    try {
      const compressedPhoto = await compressProfilePicture(file);
      setPhotoUrl(compressedPhoto);
      setSelectedPhotoFile(file);
      setPhotoSuccess('Profile picture uploaded successfully!');
    } catch (err) {
      setError(err.message || 'Failed to process profile picture.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleCancel = () => {
    setPhotoSuccess('');
    navigate('/profile');
  };

  const handleSave = async () => {
    setError('');
    setPhotoSuccess('');
    setSaving(true);

    try {
      let savedPhotoUrl = photoUrl;
      if (selectedPhotoFile) {
        setUploading(true);
        try {
          const result = await uploadProfilePicture(selectedPhotoFile);
          if (!result?.profilePicturePath) {
            throw new Error('The server did not return the uploaded image path.');
          }
          savedPhotoUrl = getProfilePictureUrl(result.profilePicturePath);
        } finally {
          setUploading(false);
        }
      }

      await updateProfile(user?.email || '', form);

      updateCustomerProfile?.({
        fullName: form.fullName,
        phoneNumber: form.mobileNumber,
        barangay: form.barangay,
        municipality: form.municipality,
        province: form.province,
        additionalNotes: form.additionalNotes,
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
          photoUrl: savedPhotoUrl,
          avatarUrl: savedPhotoUrl,
          profilePicture: savedPhotoUrl,
        })
      );

      if (selectedPhotoFile) {
        updateCustomerAvatar?.(savedPhotoUrl);
      }
      setPhotoUrl(savedPhotoUrl);
      setSelectedPhotoFile(null);

      const savedProfile = { ...form, profilePhoto: savedPhotoUrl };
      const changedFields = [
        ...summaryFields
          .filter(([field]) =>
            field !== 'profilePhoto' &&
            savedProfile[field] !== originalForm.current?.[field]
          )
          .map(([field]) => field),
        ...(savedPhotoUrl !== originalPhoto.current ? ['profilePhoto'] : []),
      ];
      setSavedSummary({ profile: savedProfile, changedFields });
      setShowModal(true);
    } catch (err) {
      setError(err.message || 'Failed to save profile information.');
    } finally {
      setSaving(false);
    }
  };

  const savedProfileRows = savedSummary
    ? summaryFields.map(([key, label]) => ({
      key,
      label,
      value: key === 'profilePhoto'
        ? savedSummary.changedFields.includes(key) ? 'Updated' : 'No change'
        : savedSummary.profile[key] || 'Not provided',
      changed: savedSummary.changedFields.includes(key),
    }))
    : [];

  return (
    <div className="screen with-nav profile-screen edit-rider-screen customer-edit-account-screen">
      <StatusBar />

      <header className="edit-rider-header">
        <button
          type="button"
          className="back-btn"
          onClick={handleCancel}
          aria-label="Back"
        >
          <Icon name="arrow-left" size={19} color="#141a29" />
        </button>
        <h1 className="edit-rider-title">Edit Account</h1>
      </header>

      <main className="edit-rider-content">
        <section className="profile-photo-section">
          <div className="photo-card">
            <h2 className="section-title">Profile Photo</h2>
            <div className="photo-preview">
              <button
                type="button"
                className="avatar-placeholder customer-edit-avatar"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                aria-label={photoUrl ? 'Change profile photo' : 'Add profile photo'}
              >
                {photoUrl
                  ? (
                    <img
                      src={photoUrl}
                      alt=""
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        objectFit: 'cover',
                      }}
                    />
                  )
                  : <Icon name="user" size={40} color="#6b758c" />}
                <span className="camera-badge" aria-hidden="true">
                  <Icon name="camera" size={16} color="#fff" />
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                aria-label="Choose profile photo"
                onChange={handlePhotoChange}
                disabled={uploading}
              />
            </div>
            <p className="photo-hint">
              {uploading ? 'Uploading photo...' : 'Tap the camera icon to update your photo.'}
            </p>
          </div>
        </section>

        {photoSuccess && (
          <div className="profile-photo-upload-feedback success" role="status">
            {photoSuccess}
          </div>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <section className="personal-info-section">
          <h2 className="section-title">Personal Information</h2>
          <form
            className="info-card"
            onSubmit={(event) => event.preventDefault()}
          >
            <CustomerEditField
              icon="id-card"
              label="Customer ID"
              value={form.customerId}
              disabled
            />
            <CustomerEditField
              icon="user"
              label="Full name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <CustomerEditField
              icon="phone"
              label="Mobile number"
              value={form.mobileNumber}
              type="tel"
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
            />
            <CustomerEditField
              icon="mail"
              label="Email"
              value={form.email}
              type="email"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <CustomerEditField
              icon="map-pin"
              label="Barangay"
              value={form.barangay}
              onChange={(e) => setForm({ ...form, barangay: e.target.value })}
            />
            <CustomerEditField
              icon="map-pin"
              label="Municipality"
              value={form.municipality}
              onChange={(e) => setForm({ ...form, municipality: e.target.value })}
            />
            <CustomerEditField
              icon="map-pin"
              label="Province"
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
            />
            <CustomerEditField
              icon="map-pin"
              label="Additional notes"
              value={form.additionalNotes}
              onChange={(e) => setForm({ ...form, additionalNotes: e.target.value })}
            />

          </form>

          <footer className="edit-rider-footer">
            <button
              type="button"
              className="footer-btn cancel-btn"
              onClick={handleCancel}
              disabled={saving || uploading}
            >
              Cancel
            </button>

            <button
              type="button"
              className="footer-btn save-btn"
              onClick={handleSave}
              disabled={saving || uploading}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </footer>
        </section>
      </main>

      {showModal && (
        <Modal
          title="Saved Changes"
          buttonLabel="Done"
          overlayClassName="rider-save-modal-overlay"
          cardClassName="rider-save-modal-card"
          onClose={() => {
            setShowModal(false);
            navigate('/profile');
          }}
        >
          <p className="rider-save-modal-subtitle">
            Your customer profile details have been updated.
          </p>
          <div className="rider-save-modal-summary">
            {savedProfileRows.map((row) => (
              <div
                className={`rider-save-modal-row${row.changed ? ' is-updated' : ''}`}
                key={row.key}
              >
                <span className="rider-save-modal-label">{row.label}</span>
                <strong className="rider-save-modal-value">{row.value}</strong>
                {row.changed && (
                  <span className="rider-save-modal-updated">Updated</span>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
