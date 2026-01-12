import React from 'react';

interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

interface CommentsSectionProps {
  commentsCount: number;
  comments: Comment[];
  commentText: string;
  onChangeText: (v: string) => void;
  onPost: () => void;
}

const CommentsSection: React.FC<CommentsSectionProps> = ({
  commentsCount,
  comments,
  commentText,
  onChangeText,
  onPost,
}) => {
  return (
    <div className="detail-comments">
      <h2>Comments ({commentsCount})</h2>
      <div className="comments-section">
        {comments.length === 0 ? (
          <p className="no-comments">Be the first to comment on this innovation!</p>
        ) : (
          <div className="comments-list">
            {comments.map((c) => (
              <div key={c.id} className="comment-item">
                <div className="comment-meta">
                  <strong>{c.author}</strong>
                  <span>{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p className="comment-text">{c.text}</p>
              </div>
            ))}
          </div>
        )}

        <textarea
          className="comment-input"
          placeholder="Share your thoughts and feedback..."
          rows={4}
          value={commentText}
          onChange={(e) => onChangeText(e.target.value)}
        ></textarea>
        <button className="submit-comment-btn" onClick={onPost} disabled={!commentText.trim()}>
          Post Comment
        </button>
      </div>
    </div>
  );
};

export default CommentsSection;
