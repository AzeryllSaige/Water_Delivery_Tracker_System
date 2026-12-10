
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { submitFeedback } from '../services/api.js';

export default function SendFeedback() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [category, setCategory] = useState(
    location.state?.category || 'Delivery Service Issue'
  );
  const [message, setMessage] = useState(
    location.state?.message || ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.category !== undefined) {
      setCategory(location.state.category);
    }

    if (location.state?.message !== undefined) {
      setMessage(location.state.message);
    }
  }, [location.state]);

  const handleCategoryClick = () => {
    navigate('/profile/feedback/category', {
      state: { category, message }
    });
  };

  const handleSubmit = async () => {
    if (!message.trim() || loading) return;

    if (!user) {
      setError('Please log in to submit feedback.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await submitFeedback({
        category,
        message: message.trim(),
      });

      navigate('/profile/feedback/submitted', {
        replace: true,
      });
    } catch (err) {
      console.error('Feedback submission failed:', err);
      setError(
        err.message || 'Unable to submit feedback. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const displayCategory = category === 'Other' ? 'Others' : category;

  return (
    <div className="screen with-nav profile-screen">
      <div className="edit-header">
        <button
          className="edit-back-btn"
          onClick={() => navigate('/profile')}
          aria-label="Back"
          disabled={loading}
        >
          <Icon name="arrow-left" size={18} color="#0b6e99" />
        </button>

        <h1 className="edit-header-title">Send Feedback</h1>
      </div>

      <div className="edit-scroll-content">
        <p className="feedback-intro-text">
          We value your experience! Let us know how we can improve our service or request an appeal for an order issue.
        </p>

        <div className="edit-field">
          <label className="edit-label">Feedback Category</label>

          <div
            className="feedback-category-selector"
            onClick={handleCategoryClick}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleCategoryClick();
              }
            }}
          >
            <div className="feedback-category-left">
              <Icon name="tag" size={18} color="#0b6e99" />
              <span className="feedback-category-value">
                {displayCategory}
              </span>
            </div>

            <Icon name="chevron-down" size={18} color="#6b758c" />
          </div>
        </div>

        <div className="edit-field">
          <label className="edit-label">Your Message</label>

          <textarea
            className="edit-textarea"
            rows={5}
            placeholder="Describe your feedback or order concern in detail here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
            maxLength={2000}
          />
          <small>{message.length}/2000 characters</small>
        </div>

        {error && (
          <p
            role="alert"
            style={{
              color: '#dc2626',
              fontSize: '14px',
              marginTop: '10px',
            }}
          >
            {error}
          </p>
        )}

        <div className="edit-actions feedback-submit-container">
          <button
            className="edit-btn-save feedback-submit-btn"
            onClick={handleSubmit}
            disabled={!message.trim() || loading}
          >
            <Icon name="paper-plane" size={18} color="#ffffff" />
            <span>
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
