import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export function useFocusedQuery<T>(query: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<unknown>(null);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      query().then(
        (result) => {
          if (isActive) setData(result);
        },
        (reason: unknown) => {
          if (isActive) setError(reason ?? new Error('Query failed'));
        },
      );
      return () => {
        isActive = false;
      };
    }, [query]),
  );

  if (error) throw error;
  return data;
}
