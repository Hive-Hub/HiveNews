import { collection, getDocs, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../config/firebase';
import { githubRepoFromMap } from '../models/githubRepoModels';

class GitHubReposRepository {
  constructor() {
    this.reposCollection = collection(db, 'github_repos');
  }

  getReposStream(onData, onError) {
    const q = query(this.reposCollection, orderBy('stars', 'desc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const repos = snapshot.docs.map((docSnap) =>
          githubRepoFromMap(docSnap.id, docSnap.data())
        );
        onData(repos);
      },
      (error) => {
        if (typeof onError === 'function') onError(error);
      }
    );
  }

  async getLatestRepos() {
    const q = query(this.reposCollection, orderBy('stars', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      githubRepoFromMap(docSnap.id, docSnap.data())
    );
  }
}

export const githubReposRepository = new GitHubReposRepository();
