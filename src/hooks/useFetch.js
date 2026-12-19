import { useEffect, useState } from "react";

export function useFetch(fetcher, initialData) {
  const [data, setData] = useState(initialData);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetcher(controller.signal)
      .then((result) => {
        setData(result);
        setStatus("success");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setStatus("error");
      });

    return () => controller.abort();
  }, [fetcher, attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((count) => count + 1);
  };

  return { data, status, retry };
}