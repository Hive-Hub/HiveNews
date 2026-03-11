import { useEffect, useMemo, useState } from 'react';
import { aiToolsRepository } from '../repositories/aiToolsRepository';

export default function useAiTools() {
  const [tools, setTools] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const unsubscribe = aiToolsRepository.getAiTools(
      (items) => {
        setTools(items);
        setIsLoading(false);
        setErrorMessage(null);
      },
      (error) => {
        setErrorMessage(`Failed to load tools: ${error?.message || error}`);
        setIsLoading(false);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  return useMemo(
    () => ({ tools, isLoading, errorMessage }),
    [tools, isLoading, errorMessage]
  );
}
