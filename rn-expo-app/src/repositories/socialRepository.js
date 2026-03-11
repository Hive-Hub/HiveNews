import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { commentFromMap, commentToMap } from '../models/newsModels';

class SocialRepository {
  async toggleLike(postId, userId, isLiked) {
    const postRef = doc(db, 'news_posts', postId);
    const likeRef = doc(collection(postRef, 'likes'), userId);

    if (isLiked) {
      await deleteDoc(likeRef);
      await updateDoc(postRef, { likesCount: increment(-1) });
    } else {
      await setDoc(likeRef, {
        userId,
        timestamp: serverTimestamp()
      });
      await updateDoc(postRef, { likesCount: increment(1) });
    }
  }

  async addComment(postId, comment) {
    const postRef = doc(db, 'news_posts', postId);
    await addDoc(collection(postRef, 'comments'), {
      ...commentToMap(comment),
      timestamp: serverTimestamp()
    });
    await updateDoc(postRef, { commentsCount: increment(1) });
  }

  isPostLiked(postId, userId, onData, onError) {
    const likeRef = doc(db, 'news_posts', postId, 'likes', userId);

    return onSnapshot(
      likeRef,
      (snapshot) => onData(snapshot.exists()),
      (error) => {
        if (typeof onError === 'function') onError(error);
      }
    );
  }

  getComments(postId, onData, onError) {
    const commentsQuery = query(
      collection(db, 'news_posts', postId, 'comments'),
      orderBy('timestamp', 'desc')
    );

    return onSnapshot(
      commentsQuery,
      (snapshot) => {
        const comments = snapshot.docs.map((docSnap) =>
          commentFromMap(docSnap.id, docSnap.data())
        );
        onData(comments);
      },
      (error) => {
        if (typeof onError === 'function') onError(error);
      }
    );
  }
}

export const socialRepository = new SocialRepository();
