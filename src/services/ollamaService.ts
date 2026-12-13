import type { DomainEntity, OllamaModelInfo } from '../types/springcake';

export const OLLAMA_BASE_URL = 'http://localhost:11434';

export interface OllamaTagsResult {
  ok: boolean;
  models: OllamaModelInfo[];
  error?: string;
}

interface RawOllamaTagsResponse {
  models?: OllamaModelInfo[];
}

export async function fetchOllamaModels(
  signal?: AbortSignal
): Promise<OllamaTagsResult> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 4500);

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort);

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        models: [],
        error: `Ollama respondeu com HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as RawOllamaTagsResponse;
    const models = Array.isArray(data.models) ? data.models : [];
    return { ok: true, models };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Tempo limite excedido ao conectar ao Ollama em localhost:11434.'
        : 'Não foi possível conectar ao Ollama local. Verifique se está rodando com OLLAMA_ORIGINS="*".';
    return {
      ok: false,
      models: [],
      error: message,
    };
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export function pickPreferredCoderModel(models: OllamaModelInfo[]): string {
  if (models.length === 0) return '';

  const exactQwen3Coder = models.find(
    (m) => m.name.toLowerCase() === 'qwen3-coder:30b'
  );
  if (exactQwen3Coder) return exactQwen3Coder.name;

  const priorities = [
    'qwen3-coder',
    'qwen2.5-coder',
    'deepseek-coder',
    'qwen3',
    'codellama',
    'llama3',
  ];

  for (const prefix of priorities) {
    const match = models.find((m) => m.name.toLowerCase().includes(prefix));
    if (match) return match.name;
  }

  return models[0].name;
}

export function pickLightestModel(models: OllamaModelInfo[]): string {
  if (models.length === 0) return '';

  const exactPreferred = ['qwen2.5-coder:1.5b', 'qwen3:8b', 'qwen2.5-coder:7b'];
  for (const preferred of exactPreferred) {
    const found = models.find((m) => m.name.toLowerCase() === preferred);
    if (found) return found.name;
  }

  const lightKeywords = ['1.5b', '3b', '4b', '7b', '8b', 'mini', 'small'];
  for (const keyword of lightKeywords) {
    const found = models.find((m) => m.name.toLowerCase().includes(keyword));
    if (found) return found.name;
  }

  const sortedBySize = [...models].sort((a, b) => (a.size || Infinity) - (b.size || Infinity));
  return sortedBySize[0].name;
}

export type ThinkMode = 'auto' | 'on' | 'off';

export interface StreamGenerateParams {
  model: string;
  prompt: string;
  system?: string;
  thinkMode?: ThinkMode;
  signal?: AbortSignal;
  onChunk: (chunk: string) => void;
  onThinking?: (chunk: string) => void;
}

interface RawOllamaStreamChunk {
  response?: string;
  thinking?: string;
  done?: boolean;
  error?: string;
  eval_count?: number;
  eval_duration?: number;
}

export interface StreamGenerateSummary {
  evalCount?: number;
  evalDurationNs?: number;
}

/**
 * Splits inline <think>...</think> tags across arbitrary streaming chunks
 * without losing partial tag boundaries.
 */
function createInlineThinkSplitter(
  onThinking: (text: string) => void,
  onContent: (text: string) => void
) {
  let inThink = false;
  let pending = '';

  const OPEN_TAG = '<think>';
  const CLOSE_TAG = '</think>';

  const flushSafePrefix = (tag: string, emit: (t: string) => void) => {
    // Keep up to tag.length - 1 trailing chars in case a tag is split across chunks
    const keep = tag.length - 1;
    if (pending.length > keep) {
      emit(pending.slice(0, pending.length - keep));
      pending = pending.slice(pending.length - keep);
    }
  };

  return {
    push(chunk: string) {
      pending += chunk;
      while (pending.length > 0) {
        if (!inThink) {
          const openIdx = pending.indexOf(OPEN_TAG);
          if (openIdx !== -1) {
            if (openIdx > 0) onContent(pending.slice(0, openIdx));
            pending = pending.slice(openIdx + OPEN_TAG.length);
            inThink = true;
          } else {
            flushSafePrefix(OPEN_TAG, onContent);
            break;
          }
        } else {
          const closeIdx = pending.indexOf(CLOSE_TAG);
          if (closeIdx !== -1) {
            if (closeIdx > 0) onThinking(pending.slice(0, closeIdx));
            pending = pending.slice(closeIdx + CLOSE_TAG.length);
            inThink = false;
          } else {
            flushSafePrefix(CLOSE_TAG, onThinking);
            break;
          }
        }
      }
    },
    end() {
      if (pending.length > 0) {
        if (inThink) {
          onThinking(pending);
        } else {
          onContent(pending);
        }
        pending = '';
      }
    },
  };
}

export async function streamOllamaGenerate({
  model,
  prompt,
  system,
  thinkMode = 'auto',
  signal,
  onChunk,
  onThinking,
}: StreamGenerateParams): Promise<StreamGenerateSummary> {
  const buildBody = (mode: ThinkMode) => {
    const payload: Record<string, unknown> = {
      model,
      prompt,
      system,
      stream: true,
    };
    if (mode === 'on') payload.think = true;
    if (mode === 'off') payload.think = false;
    return JSON.stringify(payload);
  };

  const doFetch = async (mode: ThinkMode): Promise<Response> => {
    try {
      return await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: buildBody(mode),
        signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(
        'Falha de conexão ou CORS com o Ollama (http://localhost:11434). Execute `OLLAMA_ORIGINS="*" ollama serve` e tente novamente.'
      );
    }
  };

  let response = await doFetch(thinkMode);

  // Graceful fallback if user explicitly enabled/disabled think on a model that rejects the `think` flag
  if (!response.ok && thinkMode !== 'auto') {
    const detail = await response.text().catch(() => '');
    if (detail.toLowerCase().includes('think')) {
      response = await doFetch('auto');
    } else {
      throw new Error(
        `Erro HTTP ${response.status} do Ollama${detail ? `: ${detail.slice(0, 200)}` : ''}`
      );
    }
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `Erro HTTP ${response.status} do Ollama${detail ? `: ${detail.slice(0, 200)}` : ''}`
    );
  }

  if (!response.body) {
    throw new Error('O navegador não retornou um stream legível do Ollama.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  const summary: StreamGenerateSummary = {};
  const splitter = createInlineThinkSplitter(
    (thinkText) => onThinking?.(thinkText),
    (contentText) => onChunk(contentText)
  );

  const handleParsed = (parsed: RawOllamaStreamChunk) => {
    if (parsed.error) {
      throw new Error(parsed.error);
    }
    if (parsed.thinking) {
      onThinking?.(parsed.thinking);
    }
    if (parsed.response) {
      splitter.push(parsed.response);
    }
    if (parsed.done) {
      summary.evalCount = parsed.eval_count;
      summary.evalDurationNs = parsed.eval_duration;
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed) as RawOllamaStreamChunk;
          handleParsed(parsed);
        } catch (parseErr) {
          if (parseErr instanceof Error && parseErr.message !== trimmed) {
            if (!parseErr.message.startsWith('Unexpected')) {
              throw parseErr;
            }
          }
        }
      }
    }

    if (buffer.trim()) {
      try {
        const parsed = JSON.parse(buffer.trim()) as RawOllamaStreamChunk;
        handleParsed(parsed);
      } catch {
        // ignore trailing fragment
      }
    }

    splitter.end();
  } finally {
    reader.releaseLock();
  }

  return summary;
}

interface RawSuggestedEntity {
  name?: string;
  nome?: string;
  fields?: string;
  campos?: string;
  relationships?: string;
  relacionamentos?: string;
}

function extractJsonArray(rawText: string): RawSuggestedEntity[] {
  // Strip <think>...</think> blocks emitted by reasoning models like qwen3
  const withoutThink = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : withoutThink;

  const startIdx = candidate.indexOf('[');
  const endIdx = candidate.lastIndexOf(']');
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error('O modelo não retornou um array JSON válido de entidades.');
  }

  const jsonSlice = candidate.slice(startIdx, endIdx + 1);
  const parsed: unknown = JSON.parse(jsonSlice);
  if (!Array.isArray(parsed)) {
    throw new Error('O formato retornado não é uma lista de entidades.');
  }
  return parsed as RawSuggestedEntity[];
}

export async function suggestEntitiesWithOllama(params: {
  projectName: string;
  projectDescription: string;
  model: string;
  signal?: AbortSignal;
  onThinking?: (chunk: string) => void;
}): Promise<DomainEntity[]> {
  const { projectName, projectDescription, model, signal, onThinking } = params;

  const prompt = `Você é um arquiteto Java/Spring Boot. Analise o projeto abaixo e sugira de 4 a 5 entidades de domínio essenciais.

Projeto: ${projectName || 'Sistema Web Full-Stack'}
Descrição: ${projectDescription || 'Aplicação corporativa para gestão de recursos e usuários.'}

Retorne APENAS um JSON Array válido (sem explicações, sem texto extra) no formato exato:
[
  {
    "name": "NomeEntidadeEmPascalCase",
    "fields": "id: UUID, campo1: String, campo2: BigDecimal, criadoEm: OffsetDateTime",
    "relationships": "1:N com OutraEntidade"
  }
]`;

  let raw = '';
  await streamOllamaGenerate({
    model,
    prompt,
    thinkMode: 'auto',
    signal,
    onThinking,
    onChunk: (chunk) => {
      raw += chunk;
    },
  });

  const items = extractJsonArray(raw);

  const timestamp = Date.now();
  const entities: DomainEntity[] = items
    .map((item, index) => ({
      id: `ai-entity-${timestamp}-${index}`,
      name: String(item.name ?? item.nome ?? '').trim(),
      fields: String(item.fields ?? item.campos ?? '').trim(),
      relationships: String(item.relationships ?? item.relacionamentos ?? '').trim(),
    }))
    .filter((e) => e.name.length > 0);

  if (entities.length === 0) {
    throw new Error('Nenhuma entidade válida foi extraída da resposta do modelo.');
  }

  return entities;
}

export function formatModelSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${Math.round(mb)} MB`;
}
