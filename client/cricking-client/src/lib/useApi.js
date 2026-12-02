import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "./api";

// Fetches a GET endpoint on mount. Returns { data, loading, error, reload }.
export default function useApi(path, initial = null) {
  const [state, setState] = useState({ data: initial, loading: true, error: null });

  const load = useCallback(async () => {
    try {
      const res = await api.get(path);
      setState({ data: res.data, loading: false, error: null });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: errorMessage(err) }));
    }
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
