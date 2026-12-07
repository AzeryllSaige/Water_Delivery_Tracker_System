import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

const categories = [
  { id: 'Delivery Service Issue', title: 'Delivery Service Issue', subtext: 'Late, missed or incomplete delivery' },
  { id: 'Water Quality', title: 'Water Quality', subtext: 'Taste, smell, clarity or container cleanliness' },
  { id: 'Order Appeal', title: 'Order Appeal', subtext: 'Request a review or refund for an order' },
  { id: 'Other', title: 'Other', subtext: 'Anything else you would like to tell us' },
];

export default function FeedbackCategory() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState(location.state?.category || 'Delivery Service Issue');
  const [currentMessage, setCurrentMessage] = useState(location.state?.message || '');

  useEffect(() => {
    if (location.state?.category) {
      setSelectedCategory(location.state.category);
    }
    if (location.state?.message !== undefined) {
      setCurrentMessage(location.state.message);
    }
  }, [location.state]);

  const handleConfirm = () => {
    navigate('/profile/feedback', {
      state: {
        category: selectedCategory,
        message: currentMessage
      }
    });
  };

  return (
    <div className="screen with-nav profile-screen">
      <div className="edit-header">
        <button
          className="edit-back-btn"
          onClick={() => navigate('/profile/feedback', { state: { category: selectedCategory, message: currentMessage } })}
          aria-label="Back"
        >
          <Icon name="arrow-left" size={18} color="#0b6e99" />
        </button>
        <h1 className="edit-header-title">Feedback Category</h1>
      </div>

      <div className="edit-scroll-content">
        <p className="feedback-intro-text">
          Choose what your feedback is about so we can send it to the right team.
        </p>

        <div className="feedback-categories-list" role="radiogroup" aria-label="Feedback Category">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <div
                key={cat.id}
                className={`feedback-category-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setSelectedCategory(cat.id)
                  }
                }}
              >
                <div className="feedback-category-card-text">
                  <span className="feedback-cat-title">{cat.title}</span>
                  <span className="feedback-cat-sub">{cat.subtext}</span>
                </div>
                <div className={`custom-radio ${isSelected ? 'selected' : ''}`}>
                  {isSelected && <div className="custom-radio-dot" />}
                </div>
              </div>
            );
          })}
        </div>

        <div className="edit-actions feedback-confirm-container">
          <button className="edit-btn-save feedback-confirm-btn" onClick={handleConfirm}>
            Confirm Category
          </button>
        </div>
      </div>
    </div>
  );
}
