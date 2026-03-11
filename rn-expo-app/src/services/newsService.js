import { NEWS_ARTICLES } from '../data/mockNews';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getNewsFeed({ query = '', category = 'All' } = {}) {
  await delay(300);

  const normalizedQuery = query.trim().toLowerCase();

  return NEWS_ARTICLES.filter((article) => {
    const categoryMatch = category === 'All' || article.category === category;
    if (!categoryMatch) return false;

    if (!normalizedQuery) return true;

    const haystack = `${article.title} ${article.excerpt} ${article.content} ${article.tags.join(' ')}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  }).sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
}
