import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function SendFeedback() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [category, setCategory] = useState(location.state?.category || 'Delivery Service Issue');
  const [message, setMessage] = useState(location.state?.message || '');

  // Sync category or message passed back via router state if any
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

  const handleSubmit = () => {
    if (!message.trim()) return;
    const feedbacks = JSON.parse(localStorage.getItem('aquatrack_feedbacks') || '[]');
    const reference = `FB-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    feedbacks.push({
      id: Date.now(),
      reference,
      category,
      message,
      userEmail: user?.email || 'customer@aquatrack.com',
      date: new Date().toISOString()
    });
    localStorage.setItem('aquatrack_feedbacks', JSON.stringify(feedbacks));
    navigate('/profile/feedback/submitted');
  };

  const displayCategory = category === 'Other' ? 'Others' : category;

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
                event.preventDefault()
                handleCategoryClick()
              }
            }}
          >
            <div className="feedback-category-left">
              <Icon name="tag" size={18} color="#0b6e99" />
              <span className="feedback-category-value">{displayCategory}</span>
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
          />
        </div>

        <div className="edit-actions feedback-submit-container">
          <button
            className="edit-btn-save feedback-submit-btn"
            onClick={handleSubmit}
            disabled={!message.trim()}
          >
            <Icon name="paper-plane" size={18} color="#ffffff" />
            <span>Submit Feedback</span>
          </button>
        </div>
      </div>
    </div>
  );
}