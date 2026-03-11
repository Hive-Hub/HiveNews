import { useCallback, useEffect, useMemo, useState } from 'react';
import { newsRepository } from '../repositories/newsRepository';

function filterFeed(items, query, category) {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((article) => {
    const categoryMatch = category === 'All' || article.category === category;
    if (!categoryMatch) return false;

    if (!normalizedQuery) return true;

    const haystack = `${article.title} ${article.excerpt} ${article.content} ${(article.tags || []).join(' ')}`.toLowerCase();
    const categoryText = `${article.category || ''}`.toLowerCase();
    if (categoryText.includes(normalizedQuery)) return true;
    return haystack.includes(normalizedQuery);
  });
}

export default function useNewsFeed({ query, category }) {
  const [rawItems, setRawItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadLatest = useCallback(async (refresh = false) => {
    try {
      setError(null);
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const feed = await newsRepository.getLatestNews();
      setRawItems(feed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load news');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = newsRepository.getNewsStream(
      (items) => {
        setRawItems(items);
        setIsLoading(false);
        setError(null);
      },
      (err) => {
        setError(err?.message || 'Unable to load news');
        setIsLoading(false);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const items = useMemo(() => filterFeed(rawItems, query, category), [rawItems, query, category]);

  const result = useMemo(
    () => ({
      items,
      isLoading,
      isRefreshing,
      error,
      reload: () => loadLatest(false),
      refresh: () => loadLatest(true)
    }),
    [items, isLoading, isRefreshing, error, loadLatest]
  );

  return result;
}
