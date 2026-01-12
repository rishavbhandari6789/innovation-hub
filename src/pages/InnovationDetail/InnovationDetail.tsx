import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import DetailHeader from './components/DetailHeader';
import TitleSection from './components/TitleSection';
import MetaSection from './components/MetaSection';
import DescriptionSection from './components/DescriptionSection';
import TagsSection from './components/TagsSection';
import CommentsSection from './components/CommentsSection';
import EngagementCard from './components/EngagementCard';
import TimelineCard from './components/TimelineCard';
import SimilarIdeasCard from './components/SimilarIdeasCard';

import { getStatusClass, getPriorityColor } from './utils/helpers';
import { useIdeasData } from '../Innovation/hooks/useIdeasData';
import './InnovationDetail.css';

import { api } from '../../api/client';
import type { Idea, Comment } from '../../api/types';

const InnovationDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { ideas, refresh } = useIdeasData();

  const [idea, setIdea] = useState<Idea | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const ideaRes = await api.getIdea(id);
      const comRes = await api.getComments(id);
      setIdea(ideaRes);
      setComments(comRes);
    } catch (e) {
      console.error(e);
      setIdea(null);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

  const similarIdeas = useMemo(() => {
    if (!idea) return [];
    return (ideas || [])
      .filter((i: any) => i.id !== (idea.legacyId ?? idea.id))
      .slice(0, 3);
  }, [ideas, idea]);

  const handleVote = async () => {
    if (!id) return;
    try {
      await api.voteIdea(id);
      await load();
      await refresh?.();
    } catch (e) {
      alert('Vote failed. Backend not reachable.');
    }
  };

  const handlePostComment = async () => {
    if (!id || !commentText.trim()) return;
    try {
      await api.addComment(id, { text: commentText, author: 'Anonymous' });
      setCommentText('');
      await load();
      await refresh?.();
    } catch (e) {
      alert('Failed to post comment.');
    }
  };

  if (loading) {
    return <p style={{ padding: 40 }}>Loading...</p>;
  }

  if (!idea) {
    return (
      <div className="innovation-detail">
        <button onClick={() => navigate('/innovation')}>← Back</button>
        <h1>Innovation not found</h1>
      </div>
    );
  }

  return (
    <div className="innovation-detail">
      <DetailHeader onBack={() => navigate('/innovation')} />

      <div className="detail-content">
        <div className="detail-main">
          <TitleSection
            title={idea.title}
            status={idea.status}
            priority={idea.priority}
            getStatusClass={getStatusClass}
            getPriorityColor={getPriorityColor}
          />

          <MetaSection
            author={idea.author}
            authorRole={idea.authorRole}
            submittedDate={idea.submittedDate}
          />

          <DescriptionSection description={idea.description} />
          {/* <TagsSection tags={idea.tags} /> */}
          <TagsSection tags={idea.tags}
              priority={idea.priority}
              getPriorityColor={getPriorityColor}
            />

          <CommentsSection
            commentsCount={idea.comments}
            comments={comments}
            commentText={commentText}
            onChangeText={setCommentText}
            onPost={handlePostComment}
          />
        </div>

        <div className="detail-sidebar">
          <EngagementCard
            votes={idea.votes}
            comments={idea.comments}
            onVote={handleVote}
          />
          <TimelineCard
            status={idea.status}
            submittedDate={idea.submittedDate}
          />
          <SimilarIdeasCard similarIdeas={similarIdeas} />
        </div>
      </div>
    </div>
  );
};

export default InnovationDetail;