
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
    <div className="screen with-nav profile-screen send-feedback-screen">
      <div className="send-feedback-content">
        <header className="send-feedback-header">
          <button
            type="button"
            className="send-feedback-back"
            onClick={() => navigate('/profile')}
            aria-label="Back to profile"
            disabled={loading}
          >
            <Icon name="arrow-left" size={20} />
          </button>

          <div className="send-feedback-header-copy">
            <h1>Send Feedback</h1>
            <p>
              We value your experience. Tell us how we can improve or request an
              appeal for an order issue.
            </p>
          </div>

          <span className="send-feedback-header-icon" aria-hidden="true">
            <Icon name="message-square" size={23} />
          </span>
        </header>

        <section className="send-feedback-form-card" aria-label="Feedback form">
          <div className="edit-field">
            <label className="edit-label" id="feedback-category-label">
              Feedback Category
            </label>

            <div
              className="feedback-category-selector"
              onClick={handleCategoryClick}
              role="button"
              tabIndex={0}
              aria-labelledby="feedback-category-label"
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleCategoryClick();
                }
              }}
            >
              <div className="feedback-category-left">
                <Icon name="tag" size={20} color="#0b6e99" />
                <span className="feedback-category-value">
                  {displayCategory}
                </span>
              </div>

              <Icon name="chevron-down" size={19} color="#526d7c" />
            </div>
          </div>

          <div className="edit-field">
            <label className="edit-label" htmlFor="feedback-message">
              Your Message
            </label>

            <textarea
              id="feedback-message"
              className="edit-textarea send-feedback-textarea"
              rows={7}
              placeholder="Describe your feedback or order concern in detail here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              maxLength={2000}
              aria-describedby="feedback-character-count"
            />
            <small
              className="send-feedback-character-count"
              id="feedback-character-count"
            >
              {message.length}/2000 characters
            </small>
          </div>

          {error && (
            <p className="send-feedback-error" role="alert">
              {error}
            </p>
          )}

          <div className="edit-actions feedback-submit-container">
            <button
              type="button"
              className="edit-btn-save feedback-submit-btn"
              onClick={handleSubmit}
              disabled={!message.trim() || loading}
            >
              <Icon name="paper-plane" size={19} color="#ffffff" />
              <span>
                {loading ? 'Submitting...' : 'Submit Feedback'}
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
