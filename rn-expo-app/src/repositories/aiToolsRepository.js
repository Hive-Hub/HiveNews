import { addDoc, collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { aiToolFromMap, aiToolToMap } from '../models/aiToolModels';
import {
  aiToolSubmissionFromMap,
  aiToolSubmissionToMap
} from '../models/aiToolSubmissionModels';

class AiToolsRepository {
  constructor() {
    this.toolsCollection = collection(db, 'ai_tools');
    this.submissionsCollection = collection(db, 'ai_tool_submissions');
  }

  getAiTools(onData, onError) {
    return onSnapshot(
      this.toolsCollection,
      (snapshot) => {
        const tools = snapshot.docs.map((docSnap) => aiToolFromMap(docSnap.id, docSnap.data()));
        onData(tools);
      },
      (error) => {
        if (typeof onError === 'function') onError(error);
      }
    );
  }

  async addAiTool(tool) {
    await addDoc(this.toolsCollection, aiToolToMap(tool));
  }

  async submitAiToolSubmission(submission) {
    await addDoc(this.submissionsCollection, aiToolSubmissionToMap(submission));
  }

  getUserAiToolSubmissions(userId, onData, onError) {
    const q = query(this.submissionsCollection, where('submittedByUserId', '==', userId));

    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs
          .map((docSnap) => aiToolSubmissionFromMap(docSnap.id, docSnap.data()))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        onData(items);
      },
      (error) => {
        if (typeof onError === 'function') onError(error);
      }
    );
  }
}

export const aiToolsRepository = new AiToolsRepository();
