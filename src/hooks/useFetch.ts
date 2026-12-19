import { useEffect, useState } from "react";

import { api } from "../lib/api";

export function useFetch<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    api
      .get<T>(path)
      .then((response) => {
        if (isMounted) setData(response.data);
      })
      .catch(() => {
        if (isMounted) setError("No fue posible cargar la informacion.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [path]);

  return { data, loading, error };
}
