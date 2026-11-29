import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function FeedbackSubmitted() {
  const navigate = useNavigate();
  const location = useLocation();

  const feedbacks = JSON.parse(localStorage.getItem('aquatrack_feedbacks') || '[]');
  const lastFeedback = feedbacks.length > 0 ? feedbacks[feedbacks.length - 1] : null;

  const displayType = lastFeedback ? (lastFeedback.category === 'Other' ? 'Others' : lastFeedback.category) : 'Others';
  const referenceId = lastFeedback?.reference || 'FB-2048';

  return (
    <div className="screen with-nav profile-screen">
      <div className="edit-scroll-content feedback-submitted-content">
        {/* Top Confirmation Icon & Header */}
        <div className="feedback-submitted-header">
          <div className="confirmation-badge">
            <div className="check-circle">
              <Icon name="check" size={18} color="#ffffff" strokeWidth={2} />
            </div>
          </div>
          <h1 className="feedback-submitted-title">Feedback submitted</h1>
          <p className="feedback-submitted-subtitle">
            Thank you for helping us improve AquaTrack. Our team will review your message soon.
          </p>
        </div>

        {/* Summary Card */}
        <div className="summary-card">
          <div className="summary-row">
            <span className="summary-label">Type</span>
            <span className="summary-value">{displayType}</span>
          </div>
          <div className="summary-divider" />
          <div className="summary-row">
            <span className="summary-label">Reference</span>
            <span className="summary-value">{referenceId}</span>
          </div>
          <div className="summary-divider" />
          <div className="summary-row">
            <span className="summary-label">Status</span>
            <span className="status-badge">Received</span>
          </div>
        </div>

        {/* Bottom Stacked Full-Width Pill Buttons */}
        <div className="feedback-actions">
          <button className="btn-back-to-profile" onClick={() => navigate('/profile')}>
            Back to profile
          </button>
          <button className="btn-send-another" onClick={() => {
            const updatedFeedbacks = JSON.parse(localStorage.getItem('aquatrack_feedbacks') || '[]');
            updatedFeedbacks.pop();
            localStorage.setItem('aquatrack_feedbacks', JSON.stringify(updatedFeedbacks));
            navigate('/profile/feedback', { state: { category: '', message: '' } });
          }}>
            Send another
          </button>
        </div>
      </div>
    </div>
  );
}
