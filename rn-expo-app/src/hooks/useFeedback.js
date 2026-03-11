import { useEffect, useMemo, useState } from 'react';
import { feedbackRepository } from '../repositories/feedbackRepository';

export default function useFeedback(userId) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userTickets, setUserTickets] = useState([]);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (!userId) {
      setUserTickets([]);
      return undefined;
    }

    const unsubscribe = feedbackRepository.getUserFeedbackStream(
      userId,
      (tickets) => {
        setUserTickets(tickets);
      },
      (error) => {
        setErrorMessage(error?.message || 'Failed to load feedback tickets');
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [userId]);

  const sendFeedback = async ({ userEmail, subject, message }) => {
    if (!userId) return false;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await feedbackRepository.submitFeedback({
        id: '',
        userId,
        userEmail,
        subject,
        message,
        timestamp: Date.now(),
        status: 'pending'
      });
      return true;
    } catch (error) {
      setErrorMessage(error?.message || 'Feedback submission failed');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return useMemo(
    () => ({
      isSubmitting,
      userTickets,
      errorMessage,
      sendFeedback
    }),
    [isSubmitting, userTickets, errorMessage]
  );
}
