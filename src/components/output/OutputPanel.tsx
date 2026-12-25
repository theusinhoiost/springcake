import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  Download,
  Eraser,
  Eye,
  FileCode2,
  Loader2,
  Play,
  RefreshCw,
  Square,
  Terminal,
} from 'lucide-react';
import { DesignPreview } from './DesignPreview';
import { OLLAMA_EXECUTION_MODES } from '../../constants/presets';
import { translateOption } from '../../i18n/translations';
import {
  formatModelSize,
  ollamaServeCommand,
  streamOllamaGenerate,
  type ThinkMode,
} from '../../services/ollamaService';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import { buildPrompt, estimatePromptStats } from '../../utils/promptBuilder';
import { useStickToBottom } from '../../hooks/useStickToBottom';
import { downloadText, projectSlug } from '../../utils/download';
import type { OllamaStatusState } from '../../hooks/useOllamaStatus';
import type { OllamaExecutionMode } from '../../types/springcake';

interface OutputPanelProps {
  ollama: OllamaStatusState;
}

type StreamPhase = 'idle' | 'loading' | 'thinking' | 'generating';

export function OutputPanel({ ollama }: OutputPanelProps) {
  const config = useSpringCakeStore((s) => s.config);
  const promptFormat = useSpringCakeStore((s) => s.promptFormat);
  const setPromptFormat = useSpringCakeStore((s) => s.setPromptFormat);
  const rightTab = useSpringCakeStore((s) => s.rightTab);
  const setRightTab = useSpringCakeStore((s) => s.setRightTab);
  const selectedModel = useSpringCakeStore((s) => s.selectedModel);
  const setSelectedModel = useSpringCakeStore((s) => s.setSelectedModel);
  const ollamaExecutionMode = useSpringCakeStore((s) => s.ollamaExecutionMode);
  const setOllamaExecutionMode = useSpringCakeStore(
    (s) => s.setOllamaExecutionMode
  );
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';

  // Prompt Tab State
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Ollama Streaming & Thinking State
  const [thinkMode, setThinkMode] = useState<ThinkMode>('auto');
  const [thinkingOutput, setThinkingOutput] = useState('');
  const [thinkingOpen, setThinkingOpen] = useState(true);
  const [thinkingDurationSec, setThinkingDurationSec] = useState<number | null>(
    null
  );
  const [streamOutput, setStreamOutput] = useState('');
  const [streamPhase, setStreamPhase] = useState<StreamPhase>('idle');
  const [streamError, setStreamError] = useState<string | null>(null);
  const [streamMeta, setStreamMeta] = useState<string | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);

  const isStreaming = streamPhase !== 'idle';

  const abortRef = useRef<AbortController | null>(null);
  const consoleScroll = useStickToBottom(
    streamOutput,
    streamPhase === 'generating'
  );
  const thinkingScroll = useStickToBottom(
    thinkingOutput,
    streamPhase === 'thinking' && thinkingOpen
  );
  const thinkingStartedAtRef = useRef<number | null>(null);
  const thinkingFinishedRef = useRef<boolean>(false);

  const generatedPrompt = useMemo(
    () => buildPrompt(config, promptFormat, undefined, language),
    [config, promptFormat, language]
  );

  const stats = useMemo(
    () => estimatePromptStats(generatedPrompt),
    [generatedPrompt]
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = generatedPrompt;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  const handleDownloadMd = () => {
    downloadText(
      `${projectSlug(config.projectName)}-prompt.md`,
      generatedPrompt,
      'text/markdown'
    );
  };

  const handleCopyStreamOutput = async () => {
    if (!streamOutput) return;
    try {
      await navigator.clipboard.writeText(streamOutput);
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleRunOllama = async () => {
    setStreamError(null);
    setStreamMeta(null);

    if (ollama.status !== 'online') {
      setStreamError(
        en
          ? `Local Ollama is offline. Start it with "${ollamaServeCommand()}" and click refresh.`
          : `Ollama local está offline. Inicie com "${ollamaServeCommand()}" e clique em atualizar.`
      );
      return;
    }

    const activeModel = selectedModel || ollama.models[0]?.name;
    if (!activeModel) {
      setStreamError(
        en
          ? 'No local model found in Ollama. Pull a model with `ollama pull qwen3-coder:30b`.'
          : 'Nenhum modelo local encontrado no Ollama. Baixe um modelo com `ollama pull qwen3-coder:30b`.'
      );
      return;
    }

    const scopedPrompt = buildPrompt(
      config,
      promptFormat,
      ollamaExecutionMode,
      language
    );
    const controller = new AbortController();
    abortRef.current = controller;

    setThinkingOutput('');
    setThinkingDurationSec(null);
    setThinkingOpen(true);
    setStreamOutput('');
    setStreamPhase('loading');
    thinkingStartedAtRef.current = null;
    thinkingFinishedRef.current = false;
    consoleScroll.reset();
    thinkingScroll.reset();

    const startedAt = performance.now();

    try {
      const summary = await streamOllamaGenerate({
        model: activeModel,
        prompt: scopedPrompt,
        thinkMode,
        language,
        signal: controller.signal,
        onThinking: (thinkChunk) => {
          if (thinkingStartedAtRef.current === null) {
            thinkingStartedAtRef.current = performance.now();
          }
          setStreamPhase('thinking');
          setThinkingOutput((prev) => prev + thinkChunk);
        },
        onChunk: (chunk) => {
          if (
            thinkingStartedAtRef.current !== null &&
            !thinkingFinishedRef.current
          ) {
            thinkingFinishedRef.current = true;
            const sec =
              (performance.now() - thinkingStartedAtRef.current) / 1000;
            setThinkingDurationSec(Number(sec.toFixed(1)));
          }
          setStreamPhase('generating');
          setStreamOutput((prev) => prev + chunk);
        },
      });

      if (
        thinkingStartedAtRef.current !== null &&
        !thinkingFinishedRef.current
      ) {
        thinkingFinishedRef.current = true;
        const sec = (performance.now() - thinkingStartedAtRef.current) / 1000;
        setThinkingDurationSec(Number(sec.toFixed(1)));
      }

      const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
      if (summary.evalCount && summary.evalDurationNs) {
        const tokPerSec = (
          summary.evalCount /
          (summary.evalDurationNs / 1e9)
        ).toFixed(1);
        setStreamMeta(
          en
            ? `Completed in ${elapsedSec}s · ${summary.evalCount} tokens (${tokPerSec} tok/s) · ${activeModel}`
            : `Concluído em ${elapsedSec}s · ${summary.evalCount} tokens (${tokPerSec} tok/s) · ${activeModel}`
        );
      } else {
        setStreamMeta(
          en
            ? `Completed in ${elapsedSec}s · ${activeModel}`
            : `Concluído em ${elapsedSec}s · ${activeModel}`
        );
      }

      if (summary.truncated) {
        setStreamError(
          en
            ? 'The answer was cut off because it filled the context window. Try a per-layer Execution Mode.'
            : 'A resposta foi cortada por preencher a janela de contexto. Tente um Modo de Execução por camada.'
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
        setStreamMeta(
          en
            ? `Generation aborted by user after ${elapsedSec}s.`
            : `Geração interrompida pelo usuário após ${elapsedSec}s.`
        );
      } else {
        setStreamError(
          err instanceof Error
            ? err.message
            : en
              ? 'Unexpected error while generating with Ollama.'
              : 'Erro inesperado durante a geração no Ollama.'
        );
      }
    } finally {
      setStreamPhase('idle');
      abortRef.current = null;
    }
  };

  const handleStopStream = () => {
    abortRef.current?.abort();
  };

  const hasAnyConsoleContent = Boolean(
    thinkingOutput || streamOutput || isStreaming
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-zinc-50 transition-colors dark:bg-[#09090B]">
      {/* Right Column Tabs Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-200 bg-white px-4 py-2.5 dark:border-[#27272A] dark:bg-[#09090B]">
        <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-[#27272A] dark:bg-[#18181B]">
          <button
            type="button"
            onClick={() => setRightTab('prompt')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              rightTab === 'prompt'
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#27272A] dark:text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5 text-[#6366F1]" />
            {en ? 'Generated Prompt' : 'Prompt Gerado'}
          </button>
          <button
            type="button"
            onClick={() => setRightTab('preview')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              rightTab === 'preview'
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#27272A] dark:text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5 text-[#6366F1]" />
            {en ? 'Preview' : 'Prévia'}
          </button>
          <button
            type="button"
            onClick={() => setRightTab('ollama')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              rightTab === 'ollama'
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#27272A] dark:text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-[#10B981]" />
            {en ? 'Run on Ollama' : 'Executar no Ollama'}
            {isStreaming && (
              <span className="ml-1 inline-flex h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
            )}
          </button>
        </div>

        {/* Live Token Counter */}
        <div className="hidden items-center gap-2 whitespace-nowrap font-mono text-[11px] text-zinc-500 dark:text-zinc-400 sm:flex lg:hidden xl:flex">
          <span>
            {stats.words.toLocaleString(en ? 'en-US' : 'pt-BR')}{' '}
            {en ? 'words' : 'palavras'}
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">·</span>
          <span className="text-zinc-700 dark:text-zinc-300">
            ~{stats.tokens.toLocaleString(en ? 'en-US' : 'pt-BR')} tokens
          </span>
        </div>
      </div>

      {/* TAB 1: PROMPT GERADO */}
      {rightTab === 'prompt' && (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Prompt Toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-100/70 px-4 py-2 dark:border-[#27272A] dark:bg-[#18181B]/45">
            {/* Format Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-zinc-500">
                {en ? 'Format:' : 'Formato:'}
              </span>
              <div className="inline-flex rounded-md border border-zinc-200 bg-white p-0.5 dark:border-[#27272A] dark:bg-[#09090B]">
                <button
                  type="button"
                  onClick={() => setPromptFormat('markdown')}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                    promptFormat === 'markdown'
                      ? 'bg-[#6366F1] text-white'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  Markdown
                </button>
                <button
                  type="button"
                  onClick={() => setPromptFormat('xml')}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                    promptFormat === 'xml'
                      ? 'bg-[#6366F1] text-white'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  XML Tags
                </button>
              </div>
              <span className="font-mono text-[11px] text-zinc-500 sm:hidden">
                {stats.words}w · ~{stats.tokens}t
              </span>
            </div>

            {/* Copy & Download Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyPrompt()}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all ${
                  copiedPrompt
                    ? 'border-emerald-500/60 bg-emerald-50 text-emerald-700 dark:border-[#10B981]/60 dark:bg-[#10B981]/15 dark:text-[#10B981]'
                    : 'border-[#6366F1]/50 bg-[#6366F1] text-white hover:bg-indigo-500'
                }`}
              >
                {copiedPrompt ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    {en ? 'Copied!' : 'Copiado!'}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {en ? 'Copy Prompt' : 'Copiar Prompt'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadMd}
                className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
                {en ? 'Download .md' : 'Baixar .md'}
              </button>
            </div>
          </div>

          {/* Prompt Monospace Viewer */}
          <div className="flex-1 overflow-y-auto p-4">
            <pre className="whitespace-pre-wrap break-words rounded-lg border border-zinc-200 bg-white p-4 font-mono text-[12px] leading-relaxed text-zinc-800 shadow-sm shadow-zinc-900/[0.02] dark:border-[#27272A] dark:bg-[#18181B]/60 dark:text-zinc-200 dark:shadow-none">
              {generatedPrompt}
            </pre>
          </div>
        </div>
      )}

      {rightTab === 'preview' && <DesignPreview />}

      {/* TAB 2: EXECUTAR NO OLLAMA */}
      {rightTab === 'ollama' && (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Controls Bar */}
          <div className="shrink-0 space-y-3 border-b border-zinc-200 bg-zinc-100/70 p-4 dark:border-[#27272A] dark:bg-[#18181B]/45">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Model Selector */}
              <div>
                <label
                  htmlFor="ollama-model-select"
                  className="mb-1 flex items-center justify-between text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
                >
                  <span className="flex items-center gap-1.5">
                    <Cpu className="h-3 w-3 text-[#6366F1]" />
                    {en ? 'Local Model (Ollama)' : 'Modelo Local (Ollama)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void ollama.refresh()}
                    className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                  >
                    <RefreshCw
                      className={`h-2.5 w-2.5 ${
                        ollama.status === 'checking' ? 'animate-spin' : ''
                      }`}
                    />
                    {en ? 'Refresh' : 'Atualizar'}
                  </button>
                </label>
                <select
                  id="ollama-model-select"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={
                    ollama.status !== 'online' ||
                    ollama.models.length === 0 ||
                    isStreaming
                  }
                  className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-2 font-mono text-xs text-zinc-900 focus:border-[#6366F1] focus:outline-none disabled:opacity-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100"
                >
                  {ollama.models.length === 0 ? (
                    <option value="">
                      {ollama.status === 'checking'
                        ? en
                          ? 'Detecting models...'
                          : 'Detectando modelos...'
                        : en
                          ? 'No models detected'
                          : 'Nenhum modelo detectado'}
                    </option>
                  ) : (
                    ollama.models.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name}
                        {m.size ? ` (${formatModelSize(m.size)})` : ''}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Execution Mode Selector */}
              <div>
                <label
                  htmlFor="ollama-mode-select"
                  className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
                >
                  {en ? 'Execution Mode' : 'Modo de Execução'}
                </label>
                <select
                  id="ollama-mode-select"
                  value={ollamaExecutionMode}
                  onChange={(e) =>
                    setOllamaExecutionMode(
                      e.target.value as OllamaExecutionMode
                    )
                  }
                  disabled={isStreaming}
                  className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-900 focus:border-[#6366F1] focus:outline-none disabled:opacity-50 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100"
                >
                  {OLLAMA_EXECUTION_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {translateOption(mode, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons & Think Mode */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStopStream}
                    className="flex items-center gap-1.5 rounded-md border border-rose-500/60 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    {en ? 'Stop' : 'Interromper'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRunOllama()}
                    className="flex items-center gap-1.5 rounded-md bg-[#6366F1] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {en ? 'Run on Ollama' : 'Gerar no Ollama'}
                  </button>
                )}

                {/* Thinking Mode Selector */}
                <div
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white p-0.5 dark:border-[#27272A] dark:bg-[#09090B]"
                  title={
                    en
                      ? 'Controls thinking/reasoning display for compatible models like Qwen3 and DeepSeek-R1'
                      : 'Controla a exibição do raciocínio (thinking) para modelos compatíveis como Qwen3 e DeepSeek-R1'
                  }
                >
                  <span className="flex items-center gap-1 pl-1.5 pr-1 text-[10px] font-medium text-zinc-500">
                    <Brain className="h-3 w-3 text-[#6366F1]" />
                    {en ? 'Thinking:' : 'Pensamento:'}
                  </span>
                  {(
                    [
                      { value: 'auto', label: 'Auto' },
                      { value: 'on', label: en ? 'On' : 'Ativo' },
                      { value: 'off', label: 'Off' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => setThinkMode(opt.value)}
                      className={`rounded px-2 py-0.5 text-[10px] font-medium transition-colors disabled:opacity-50 ${
                        thinkMode === opt.value
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200'
                          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Live Phase Status */}
                {streamPhase === 'loading' && (
                  <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6366F1]" />
                    {en ? 'Loading model...' : 'Carregando modelo...'}
                  </span>
                )}
                {streamPhase === 'thinking' && (
                  <span className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-300">
                    <Brain className="h-3.5 w-3.5 animate-pulse text-[#6366F1]" />
                    {en ? 'Thinking...' : 'Pensando...'}
                  </span>
                )}
                {streamPhase === 'generating' && (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-[#10B981]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {en ? 'Generating response...' : 'Gerando resposta...'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyStreamOutput()}
                  disabled={!streamOutput}
                  className="flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-300 disabled:opacity-40 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-300 dark:hover:border-zinc-600"
                >
                  {copiedOutput ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600 dark:text-[#10B981]" />
                      {en ? 'Copied' : 'Copiado'}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      {en ? 'Copy Output' : 'Copiar Saída'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setThinkingOutput('');
                    setThinkingDurationSec(null);
                    setStreamOutput('');
                    setStreamMeta(null);
                    setStreamError(null);
                  }}
                  disabled={(!streamOutput && !thinkingOutput) || isStreaming}
                  className="flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-900 disabled:opacity-40 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-200"
                >
                  <Eraser className="h-3 w-3" />
                  {en ? 'Clear' : 'Limpar'}
                </button>
              </div>
            </div>

            {ollama.status === 'offline' && (
              <div className="flex items-start gap-2.5 rounded-md border border-amber-500/40 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
                <div className="space-y-1">
                  <div className="font-medium">
                    {en
                      ? 'Ollama not detected at '
                      : 'Ollama não detectado em '}
                    <code className="font-mono">http://localhost:11434</code>
                  </div>
                  <p className="text-[11px] text-amber-800/90 dark:text-amber-200/80">
                    {en
                      ? 'To run models locally from the browser, start Ollama with: '
                      : 'Para executar modelos localmente a partir do navegador, inicie o Ollama com: '}
                    <code className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[#10B981] dark:bg-black/40">
                      {ollamaServeCommand()}
                    </code>
                  </p>
                </div>
              </div>
            )}

            {streamError && (
              <div className="flex items-start gap-2 rounded-md border border-rose-500/40 bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
                <span>{streamError}</span>
              </div>
            )}
          </div>

          {/* Streaming Console (Thinking + Response) */}
          <div
            ref={consoleScroll.ref}
            onScroll={consoleScroll.onScroll}
            className="flex-1 space-y-3 overflow-y-auto p-4"
          >
            {hasAnyConsoleContent ? (
              <>
                {/* Live Thinking / Reasoning Accordion */}
                {(thinkingOutput || streamPhase === 'thinking') && (
                  <div className="overflow-hidden rounded-lg border border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-950/20">
                    <button
                      type="button"
                      onClick={() => setThinkingOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-indigo-100/70 dark:hover:bg-indigo-500/10"
                    >
                      <div className="flex items-center gap-2">
                        <Brain
                          className={`h-3.5 w-3.5 text-[#6366F1] ${
                            streamPhase === 'thinking' ? 'animate-pulse' : ''
                          }`}
                        />
                        <span className="text-xs font-medium text-indigo-800 dark:text-indigo-200">
                          {streamPhase === 'thinking'
                            ? en
                              ? 'Model thinking in progress...'
                              : 'Raciocínio do modelo em andamento...'
                            : thinkingDurationSec !== null
                              ? en
                                ? `Model thinking (${thinkingDurationSec}s)`
                                : `Raciocínio do modelo (${thinkingDurationSec}s)`
                              : en
                                ? 'Model thinking'
                                : 'Raciocínio do modelo'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span className="font-mono text-[10px]">
                          {
                            thinkingOutput
                              .trim()
                              .split(/\s+/)
                              .filter(Boolean).length
                          }{' '}
                          {en ? 'words' : 'palavras'}
                        </span>
                        {thinkingOpen ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </div>
                    </button>

                    {thinkingOpen && (
                      <div
                        ref={thinkingScroll.ref}
                        onScroll={thinkingScroll.onScroll}
                        className="max-h-64 overflow-y-auto border-t border-indigo-500/20 bg-white/80 px-3.5 py-3 dark:bg-[#09090B]/60">
                        <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {thinkingOutput}
                          {streamPhase === 'thinking' && (
                            <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-[#6366F1] align-middle" />
                          )}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* Loading placeholder before first token */}
                {streamPhase === 'loading' && !thinkingOutput && !streamOutput && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white p-4 text-xs text-zinc-600 dark:border-[#27272A] dark:bg-[#18181B]/60 dark:text-zinc-400">
                    <Loader2 className="h-4 w-4 animate-spin text-[#6366F1]" />
                    <span>
                      {en ? 'Initializing ' : 'Inicializando '}
                      <code className="font-mono text-zinc-900 dark:text-zinc-200">
                        {selectedModel}
                      </code>{' '}
                      {en
                        ? 'and waiting for the first tokens...'
                        : 'e aguardando os primeiros tokens...'}
                    </span>
                  </div>
                )}

                {/* Final Response Panel */}
                {streamOutput && (
                  <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm shadow-zinc-900/[0.02] dark:border-[#27272A] dark:bg-[#18181B]/70 dark:shadow-none">
                    <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-zinc-800 dark:text-zinc-100">
                      {streamOutput}
                      {streamPhase === 'generating' && (
                        <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#10B981] align-middle" />
                      )}
                    </pre>
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white/60 p-8 text-center dark:border-[#27272A] dark:bg-[#18181B]/30">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-400">
                  <Terminal className="h-5 w-5" />
                </div>
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {en
                    ? 'Ready to run locally via Ollama'
                    : 'Pronto para executar localmente via Ollama'}
                </p>
                <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-zinc-500">
                  {en
                    ? 'Choose a local model, select the execution mode, and click '
                    : 'Escolha o modelo local, selecione o modo de execução e clique em '}
                  <strong className="text-zinc-700 dark:text-zinc-300">
                    {en ? 'Run on Ollama' : 'Gerar no Ollama'}
                  </strong>
                  {en
                    ? '. On reasoning models (such as '
                    : '. Em modelos com raciocínio (como '}
                  <code className="font-mono text-zinc-700 dark:text-zinc-300">
                    qwen3
                  </code>{' '}
                  {en ? 'and' : 'e'}{' '}
                  <code className="font-mono text-zinc-700 dark:text-zinc-300">
                    deepseek-r1
                  </code>
                  {en
                    ? '), you can follow the live thinking process above the response.'
                    : '), você acompanha o pensamento ao vivo acima da resposta.'}
                </p>
              </div>
            )}
          </div>

          {/* Stream Summary Footer */}
          {streamMeta && (
            <div className="shrink-0 border-t border-zinc-200 bg-white px-4 py-2 font-mono text-[11px] text-zinc-500 dark:border-[#27272A] dark:bg-[#18181B]/50 dark:text-zinc-400">
              {streamMeta}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
