import { addDoc, collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { feedbackTicketFromMap, feedbackTicketToMap } from '../models/feedbackModels';

class FeedbackRepository {
  constructor() {
    this.feedbackCollection = collection(db, 'feedback');
  }

  async submitFeedback(ticket) {
    await addDoc(this.feedbackCollection, feedbackTicketToMap(ticket));
  }

  getUserFeedbackStream(userId, onData, onError) {
    const q = query(
      this.feedbackCollection,
      where('userId', '==', userId),
      orderBy('timestamp', 'desc')
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const tickets = snapshot.docs.map((docSnap) =>
          feedbackTicketFromMap(docSnap.id, docSnap.data())
        );
        onData(tickets);
      },
      (error) => {
        if (typeof onError === 'function') onError(error);
      }
    );
  }
}

export const feedbackRepository = new FeedbackRepository();
