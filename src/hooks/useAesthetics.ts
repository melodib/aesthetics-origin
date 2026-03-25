import { useState, useEffect } from 'react';
import { type Aesthetic } from '../types/aesthetic';

export const useAesthetics = () => {
  const [data, setData] = useState<Aesthetic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/data/aesthetics.json');
        if (!response.ok) throw new Error('Failed to load Atlas data');
        
        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};