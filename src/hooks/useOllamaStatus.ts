import { useCallback, useEffect, useState } from 'react';
import {
  fetchOllamaModels,
  pickPreferredCoderModel,
} from '../services/ollamaService';
import { useSpringCakeStore } from '../store/useSpringCakeStore';
import type {
  OllamaConnectionStatus,
  OllamaModelInfo,
} from '../types/springcake';

export interface OllamaStatusState {
  status: OllamaConnectionStatus;
  models: OllamaModelInfo[];
  error: string | null;
  refresh: () => Promise<void>;
}

export function useOllamaStatus(): OllamaStatusState {
  const [status, setStatus] = useState<OllamaConnectionStatus>('checking');
  const [models, setModels] = useState<OllamaModelInfo[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setStatus('checking');
    const result = await fetchOllamaModels(
      useSpringCakeStore.getState().language
    );
    if (result.ok) {
      setStatus('online');
      setModels(result.models);
      setError(null);

      // Read at call time: subscribing would re-query Ollama on every model change
      const { selectedModel, setSelectedModel } = useSpringCakeStore.getState();
      // Auto-select preferred model if none chosen or saved model no longer exists
      const exists = result.models.some((m) => m.name === selectedModel);
      if ((!selectedModel || !exists) && result.models.length > 0) {
        setSelectedModel(pickPreferredCoderModel(result.models));
      }
    } else {
      setStatus('offline');
      setModels([]);
      setError(result.error ?? 'Ollama offline.');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { status, models, error, refresh };
}
