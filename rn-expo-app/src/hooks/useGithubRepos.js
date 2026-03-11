import { useCallback, useEffect, useMemo, useState } from 'react';
import { githubReposRepository } from '../repositories/githubReposRepository';

export default function useGithubRepos() {
  const [allRepos, setAllRepos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const unsubscribe = githubReposRepository.getReposStream(
      (items) => {
        setAllRepos(items);
        setIsLoading(false);
        setErrorMessage(null);
      },
      (err) => {
        setErrorMessage(err?.message || 'Failed to load repos. Check your connection.');
        setIsLoading(false);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const refresh = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setErrorMessage(null);
      const latest = await githubReposRepository.getLatestRepos();
      setAllRepos(latest);
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to refresh repositories');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const repos = useMemo(() => {
    let filtered = allRepos;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter((repo) => repo.category === selectedCategory);
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (repo) =>
          (repo.name || '').toLowerCase().includes(q) ||
          (repo.description || '').toLowerCase().includes(q) ||
          (repo.language || '').toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [allRepos, selectedCategory, searchQuery]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(allRepos.map((repo) => repo.category || 'General'))).sort();
    return ['All', ...unique];
  }, [allRepos]);

  const search = (query) => setSearchQuery(query);
  const setCategory = (category) => setSelectedCategory(category);

  return useMemo(
    () => ({
      repos,
      isLoading,
      isRefreshing,
      errorMessage,
      selectedCategory,
      categories,
      searchQuery,
      search,
      setCategory,
      refresh
    }),
    [
      repos,
      isLoading,
      isRefreshing,
      errorMessage,
      selectedCategory,
      categories,
      searchQuery,
      refresh
    ]
  );
}
