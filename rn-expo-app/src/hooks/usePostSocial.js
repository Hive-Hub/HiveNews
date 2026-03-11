import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { socialRepository } from '../repositories/socialRepository';

export default function usePostSocial(postId) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [comments, setComments] = useState([]);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isTogglingLike, setIsTogglingLike] = useState(false);
  const [socialError, setSocialError] = useState(null);

  useEffect(() => {
    if (!postId) return undefined;

    const unsubscribeComments = socialRepository.getComments(
      postId,
      setComments,
      (error) => setSocialError(error?.message || 'Unable to load comments')
    );

    return () => {
      if (typeof unsubscribeComments === 'function') unsubscribeComments();
    };
  }, [postId]);

  useEffect(() => {
    if (!postId || !user?.uid) {
      setIsLiked(false);
      return undefined;
    }

    const unsubscribeLiked = socialRepository.isPostLiked(
      postId,
      user.uid,
      setIsLiked,
      (error) => setSocialError(error?.message || 'Unable to check like status')
    );

    return () => {
      if (typeof unsubscribeLiked === 'function') unsubscribeLiked();
    };
  }, [postId, user?.uid]);

  const toggleLike = useCallback(async () => {
    if (!postId || !user?.uid) {
      setSocialError('Please sign in to like this post.');
      return;
    }

    setIsTogglingLike(true);
    setSocialError(null);
    try {
      await socialRepository.toggleLike(postId, user.uid, isLiked);
    } catch (error) {
      setSocialError(error?.message || 'Failed to update like.');
    } finally {
      setIsTogglingLike(false);
    }
  }, [postId, user?.uid, isLiked]);

  const addComment = useCallback(
    async (text) => {
      if (!postId || !user?.uid) {
        setSocialError('Please sign in to comment.');
        return false;
      }

      const cleanText = text.trim();
      if (!cleanText) return false;

      setIsSubmittingComment(true);
      setSocialError(null);
      try {
        await socialRepository.addComment(postId, {
          userId: user.uid,
          userName: user.displayName || user.email?.split('@')?.[0] || 'Anonymous',
          userPhotoUrl: user.photoURL || '',
          text: cleanText,
          timestamp: Date.now()
        });
        return true;
      } catch (error) {
        setSocialError(error?.message || 'Failed to add comment.');
        return false;
      } finally {
        setIsSubmittingComment(false);
      }
    },
    [postId, user]
  );

  return {
    isLiked,
    comments,
    isSubmittingComment,
    isTogglingLike,
    socialError,
    toggleLike,
    addComment
  };
}
