import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export function useFocusedQuery<T>(query: () => Promise<T>) {
  const [data, setData] = useState<T>();

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      query().then((result) => {
        if (isActive) setData(result);
      });
      return () => {
        isActive = false;
      };
    }, [query]),
  );

  return data;
}
