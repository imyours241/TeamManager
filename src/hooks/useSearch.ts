import { useState, useEffect, useRef, useCallback } from 'react';

export function useSearch<T>(
  searchFn: (query: string) => Promise<T[]>,
  debounceMs: number = 300,
) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<T[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestQueryRef = useRef(query);

  latestQueryRef.current = query;

  const executeSearch = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setIsSearching(false);
        return;
      }
      try {
        setIsSearching(true);
        const data = await searchFn(searchQuery);
        // Only update if the query hasn't changed during the search
        if (latestQueryRef.current === searchQuery) {
          setResults(data);
        }
      } catch {
        if (latestQueryRef.current === searchQuery) {
          setResults([]);
        }
      } finally {
        if (latestQueryRef.current === searchQuery) {
          setIsSearching(false);
        }
      }
    },
    [searchFn],
  );

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (!query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    timerRef.current = setTimeout(() => {
      executeSearch(query);
    }, debounceMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [query, debounceMs, executeSearch]);

  return {
    query,
    setQuery,
    results,
    isSearching,
  };
}
