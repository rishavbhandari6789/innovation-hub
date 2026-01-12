import React from 'react';
import { useNavigate } from 'react-router-dom';

interface DetailHeaderProps {
  onBack?: () => void;
}

const DetailHeader: React.FC<DetailHeaderProps> = ({ onBack }) => {
  const navigate = useNavigate();

  return (
    <div className="detail-header">
      <button
        onClick={() => (onBack ? onBack() : navigate('/innovation'))}
        className="back-btn"
      >
        ← Back to Innovations
      </button>
    </div>
  );
};

export default DetailHeader;
