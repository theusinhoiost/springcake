import type { AppLanguage } from '../store/useSpringCakeStore';
import type { DomainEntity, OllamaModelInfo } from '../types/springcake';

export const OLLAMA_BASE_URL = 'http://localhost:11434';

/**
 * Ollama already accepts localhost origins. Only a deployed SpringCake needs
 * OLLAMA_ORIGINS, and then just for its own origin: "*" would let any website
 * use the local models.
 */
export function ollamaServeCommand(
  location: Pick<Location, 'hostname' | 'origin'> = window.location
): string {
  const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  return isLocal
    ? 'ollama serve'
    : `OLLAMA_ORIGINS="${location.origin}" ollama serve`;
}

const CONTEXT_STEP = 4096;

/**
 * Ollama silently truncates to its default window (4096 tokens on many setups),
 * which a full blueprint nearly fills by itself. Size it for prompt + answer.
 */
export function computeNumCtx(prompt: string, outputReserve: number): number {
  const promptTokens = Math.ceil(prompt.length / 3);
  return Math.ceil((promptTokens + outputReserve) / CONTEXT_STEP) * CONTEXT_STEP;
}

export interface OllamaTagsResult {
  ok: boolean;
  models: OllamaModelInfo[];
  error?: string;
}

interface RawOllamaTagsResponse {
  models?: OllamaModelInfo[];
}

export async function fetchOllamaModels(
  language: AppLanguage,
  signal?: AbortSignal
): Promise<OllamaTagsResult> {
  const en = language === 'en';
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
        error: en
          ? `Ollama responded with HTTP ${response.status}.`
          : `Ollama respondeu com HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as RawOllamaTagsResponse;
    const models = Array.isArray(data.models) ? data.models : [];
    return { ok: true, models };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? en
          ? 'Timed out connecting to Ollama at localhost:11434.'
          : 'Tempo limite excedido ao conectar ao Ollama em localhost:11434.'
        : en
          ? `Could not connect to local Ollama. Start it with: ${ollamaServeCommand()}`
          : `Não foi possível conectar ao Ollama local. Inicie com: ${ollamaServeCommand()}`;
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

/** Drops embedding models and cloud models, which would send the project off-device. */
function localTextModels(models: OllamaModelInfo[]): OllamaModelInfo[] {
  return models.filter((m) => {
    const name = m.name.toLowerCase();
    return !/embed|bge-|minilm/.test(name) && !name.endsWith('cloud');
  });
}

export function pickPreferredCoderModel(allModels: OllamaModelInfo[]): string {
  const models = localTextModels(allModels);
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

export function pickLightestModel(allModels: OllamaModelInfo[]): string {
  const models = localTextModels(allModels);
  if (models.length === 0) return '';

  const exactPreferred = ['qwen2.5-coder:1.5b', 'qwen3:8b', 'qwen2.5-coder:7b'];
  for (const preferred of exactPreferred) {
    const found = models.find((m) => m.name.toLowerCase() === preferred);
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
  /** Tokens kept free for reasoning + answer when sizing the context window. */
  outputReserve?: number;
  language: AppLanguage;
  signal?: AbortSignal;
  onChunk: (chunk: string) => void;
  onThinking?: (chunk: string) => void;
}

interface RawOllamaStreamChunk {
  response?: string;
  thinking?: string;
  done?: boolean;
  done_reason?: string;
  error?: string;
  eval_count?: number;
  eval_duration?: number;
}

export interface StreamGenerateSummary {
  /** The model ran out of context before finishing its answer. */
  truncated?: boolean;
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
  outputReserve = 12288,
  language,
  signal,
  onChunk,
  onThinking,
}: StreamGenerateParams): Promise<StreamGenerateSummary> {
  const en = language === 'en';
  const httpError = (status: number, detail: string) =>
    new Error(
      `${en ? 'Ollama HTTP error' : 'Erro HTTP do Ollama:'} ${status}${detail ? `: ${detail.slice(0, 200)}` : ''}`
    );

  const buildBody = (mode: ThinkMode) => {
    const payload: Record<string, unknown> = {
      model,
      prompt,
      system,
      stream: true,
      options: { num_ctx: computeNumCtx(prompt + (system ?? ''), outputReserve) },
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
        en
          ? `Connection or CORS failure with Ollama (${OLLAMA_BASE_URL}). Run \`${ollamaServeCommand()}\` and try again.`
          : `Falha de conexão ou CORS com o Ollama (${OLLAMA_BASE_URL}). Execute \`${ollamaServeCommand()}\` e tente novamente.`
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
      throw httpError(response.status, detail);
    }
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw httpError(response.status, detail);
  }

  if (!response.body) {
    throw new Error(
      en
        ? 'The browser did not return a readable Ollama stream.'
        : 'O navegador não retornou um stream legível do Ollama.'
    );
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
      summary.truncated = parsed.done_reason === 'length';
      summary.evalCount = parsed.eval_count;
      summary.evalDurationNs = parsed.eval_duration;
    }
  };

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed: RawOllamaStreamChunk;
    try {
      parsed = JSON.parse(trimmed) as RawOllamaStreamChunk;
    } catch {
      return; // malformed NDJSON fragment
    }
    handleParsed(parsed);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      lines.forEach(handleLine);
    }

    handleLine(buffer);
  } finally {
    splitter.end();
    reader.releaseLock();
  }

  return summary;
}

interface RawSuggestedEntity {
  name?: string;
  nome?: string;
  fields?: unknown;
  campos?: unknown;
  relationships?: unknown;
  relacionamentos?: unknown;
}

/** Small models often answer with arrays/objects where a string was requested. */
function flattenToText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) {
    return value.map(flattenToText).filter(Boolean).join(', ');
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.name === 'string' && typeof obj.type === 'string') {
      return `${obj.name}: ${obj.type}`;
    }
    return Object.entries(obj)
      .map(([key, v]) => `${key}: ${flattenToText(v)}`)
      .join(', ');
  }
  return String(value).trim();
}

export function parseSuggestedEntities(
  rawText: string,
  language: AppLanguage
): DomainEntity[] {
  const en = language === 'en';
  const invalid = () =>
    new Error(
      en
        ? 'The model did not return a valid JSON list of entities. Try again.'
        : 'O modelo não retornou uma lista JSON válida de entidades. Tente novamente.'
    );

  // Strip <think>...</think> blocks emitted by reasoning models like qwen3
  const withoutThink = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : withoutThink;

  const startIdx = candidate.indexOf('[');
  const endIdx = candidate.lastIndexOf(']');
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw invalid();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(candidate.slice(startIdx, endIdx + 1));
  } catch {
    throw invalid();
  }
  if (!Array.isArray(parsed)) throw invalid();

  const timestamp = Date.now();
  const entities = (parsed as (RawSuggestedEntity | null)[])
    .map((item, index) => ({
      id: `ai-entity-${timestamp}-${index}`,
      name: String(item?.name ?? item?.nome ?? '').trim(),
      fields: flattenToText(item?.fields ?? item?.campos),
      relationships: flattenToText(item?.relationships ?? item?.relacionamentos),
    }))
    .filter((e) => e.name.length > 0);

  if (entities.length === 0) throw invalid();
  return entities;
}

export async function suggestEntitiesWithOllama(params: {
  projectName: string;
  projectDescription: string;
  model: string;
  language: AppLanguage;
  signal?: AbortSignal;
  onThinking?: (chunk: string) => void;
}): Promise<DomainEntity[]> {
  const { projectName, projectDescription, model, language, signal, onThinking } =
    params;

  const prompt =
    language === 'en'
      ? `You are a Java/Spring Boot architect. Analyze the project below and suggest 4 to 5 essential domain entities.

Project: ${projectName || 'Full-Stack Web System'}
Description: ${projectDescription || 'Corporate application for managing resources and users.'}

Return ONLY a valid JSON array (no explanations, no extra text), with names in English, in this exact format:
[
  {
    "name": "EntityNameInPascalCase",
    "fields": "id: UUID, field1: String, field2: BigDecimal, createdAt: OffsetDateTime",
    "relationships": "1:N with OtherEntity"
  }
]`
      : `Você é um arquiteto Java/Spring Boot. Analise o projeto abaixo e sugira de 4 a 5 entidades de domínio essenciais.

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
    outputReserve: 6144,
    language,
    signal,
    onThinking,
    onChunk: (chunk) => {
      raw += chunk;
    },
  });

  return parseSuggestedEntities(raw, language);
}

export function formatModelSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${Math.round(mb)} MB`;
}
