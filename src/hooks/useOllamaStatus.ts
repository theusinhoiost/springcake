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

  const selectedModel = useSpringCakeStore((s) => s.selectedModel);
  const setSelectedModel = useSpringCakeStore((s) => s.setSelectedModel);

  const refresh = useCallback(async () => {
    setStatus('checking');
    const result = await fetchOllamaModels();
    if (result.ok) {
      setStatus('online');
      setModels(result.models);
      setError(null);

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
  }, [selectedModel, setSelectedModel]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { status, models, error, refresh };
}
