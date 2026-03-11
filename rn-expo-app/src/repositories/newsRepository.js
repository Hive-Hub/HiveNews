import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { newsPostFromMap } from '../models/newsModels';

class NewsRepository {
  constructor() {
    this.newsCollection = collection(db, 'news_posts');
  }

  getNewsStream(onData, onError) {
    const q = query(this.newsCollection, orderBy('timestamp', 'desc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => newsPostFromMap(doc.id, doc.data()));
        onData(items);
      },
      (error) => {
        if (typeof onError === 'function') {
          onError(error);
        }
      }
    );
  }

  async getLatestNews() {
    const q = query(this.newsCollection, orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => newsPostFromMap(doc.id, doc.data()));
  }

  async getNewsById(postId) {
    if (!postId) return null;

    const newsDoc = await getDoc(doc(db, 'news_posts', postId));
    if (!newsDoc.exists()) return null;

    return newsPostFromMap(newsDoc.id, newsDoc.data());
  }
}

export const newsRepository = new NewsRepository();
