import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  computeNumCtx,
  ollamaServeCommand,
  parseSuggestedEntities,
  pickLightestModel,
  pickPreferredCoderModel,
  streamOllamaGenerate,
} from './ollamaService';

const model = (name: string, size: number) => ({ name, size, modified_at: '' });

function mockStream(chunks: string[]) {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => {
    const encoder = new TextEncoder();
    return new Response(
      new ReadableStream({
        start(controller) {
          chunks.forEach((c) => controller.enqueue(encoder.encode(c)));
          controller.close();
        },
      })
    );
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function run() {
  let content = '';
  let thinking = '';
  const summary = await streamOllamaGenerate({
    model: 'm',
    prompt: 'p',
    language: 'en',
    onChunk: (c) => (content += c),
    onThinking: (c) => (thinking += c),
  });
  return { content, thinking, summary };
}

afterEach(() => vi.unstubAllGlobals());

describe('model selection', () => {
  it('does not mistake 14b/13b models for lightweight ones', () => {
    expect(
      pickLightestModel([model('phi4:14b', 9e9), model('gemma2:9b', 5e9)])
    ).toBe('gemma2:9b');
  });

  it('never auto-picks embedding or cloud models', () => {
    const models = [
      model('nomic-embed-text:latest', 2e8),
      model('qwen3-coder:480b-cloud', 384),
      model('mistral:7b', 4e9),
    ];
    expect(pickLightestModel(models)).toBe('mistral:7b');
    expect(pickPreferredCoderModel(models)).toBe('mistral:7b');
    expect(pickLightestModel(models.slice(0, 2))).toBe('');
  });
});

describe('streamOllamaGenerate', () => {
  it('splits <think> tags that straddle chunks', async () => {
    mockStream([
      '{"response":"<thi"}\n{"response":"nk>why</th"}\n{"resp',
      'onse":"ink>answer"}\n',
      '{"done":true,"done_reason":"stop","eval_count":3}',
    ]);
    const { content, thinking, summary } = await run();
    expect(thinking).toBe('why');
    expect(content).toBe('answer');
    expect(summary).toMatchObject({ truncated: false, evalCount: 3 });
  });

  it('surfaces every server error, including a trailing one', async () => {
    mockStream(['{"error":"Unexpected EOF"}\n']);
    await expect(run()).rejects.toThrow('Unexpected EOF');
    mockStream(['{"response":"a"}\n{"error":"out of memory"}']);
    await expect(run()).rejects.toThrow('out of memory');
  });

  it('requests an explicit context window and reports truncation', async () => {
    const fetchMock = mockStream(['{"done":true,"done_reason":"length"}\n']);
    const { summary } = await run();
    const body = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(body.options.num_ctx).toBeGreaterThanOrEqual(12288);
    expect(summary.truncated).toBe(true);
  });
});

it('sizes the context for prompt plus answer', () => {
  expect(computeNumCtx('x'.repeat(13815), 12288)).toBe(20480);
});

describe('parseSuggestedEntities', () => {
  it('flattens structured fields returned by small models', () => {
    const [entity] = parseSuggestedEntities(
      '<think>[x]</think>```json\n[{"name":"Order","fields":[{"name":"id","type":"UUID"},"total: BigDecimal"],"relationships":["1:N with Item"]}]\n```',
      'en'
    );
    expect(entity).toMatchObject({
      name: 'Order',
      fields: 'id: UUID, total: BigDecimal',
      relationships: '1:N with Item',
    });
  });

  it('reports invalid output in the UI language', () => {
    expect(() => parseSuggestedEntities('[{oops]', 'en')).toThrow(/did not return/);
    expect(() => parseSuggestedEntities('nada', 'pt')).toThrow(/não retornou/);
  });
});

it('only asks for OLLAMA_ORIGINS outside localhost, scoped to the origin', () => {
  expect(
    ollamaServeCommand({ hostname: 'localhost', origin: 'http://localhost:5173' })
  ).toBe('ollama serve');
  expect(
    ollamaServeCommand({ hostname: 'cake.dev', origin: 'https://cake.dev' })
  ).toBe('OLLAMA_ORIGINS="https://cake.dev" ollama serve');
});
