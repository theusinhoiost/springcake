import { useEffect, useRef, useState } from 'react';
import {
  CakeSlice,
  ChevronDown,
  FileDown,
  FileUp,
  Info,
  Moon,
  RefreshCw,
  ShoppingBag,
  Sun,
  Trash2,
} from 'lucide-react';
import { DEFAULT_CONFIG, ECOMMERCE_EXAMPLE_CONFIG } from '../constants/presets';
import { formatModelSize, ollamaServeCommand } from '../services/ollamaService';
import { useSpringCakeStore } from '../store/useSpringCakeStore';
import { parseConfigFile, serializeConfig } from '../utils/configFile';
import { downloadText, projectSlug } from '../utils/download';
import type { OllamaStatusState } from '../hooks/useOllamaStatus';
import type { SpringCakeConfig } from '../types/springcake';

/** True when the config holds work that is neither the defaults nor the example. */
function hasUserWork(config: SpringCakeConfig): boolean {
  const fingerprint = (c: SpringCakeConfig) =>
    JSON.stringify(
      Object.entries({
        ...c,
        entities: c.entities.map((e) => [e.name, e.fields, e.relationships]),
      }).sort(([a], [b]) => a.localeCompare(b))
    );
  const current = fingerprint(config);
  return (
    current !== fingerprint(DEFAULT_CONFIG) &&
    current !== fingerprint(ECOMMERCE_EXAMPLE_CONFIG)
  );
}

interface HeaderProps {
  ollama: OllamaStatusState;
}

export function Header({ ollama }: HeaderProps) {
  const loadEcommerceExample = useSpringCakeStore(
    (s) => s.loadEcommerceExample
  );
  const resetAll = useSpringCakeStore((s) => s.resetAll);
  const theme = useSpringCakeStore((s) => s.theme);
  const toggleTheme = useSpringCakeStore((s) => s.toggleTheme);
  const language = useSpringCakeStore((s) => s.language);
  const toggleLanguage = useSpringCakeStore((s) => s.toggleLanguage);
  const en = language === 'en';

  const replaceConfig = (action: () => void) => {
    const { config } = useSpringCakeStore.getState();
    if (
      hasUserWork(config) &&
      !window.confirm(
        en
          ? 'This will replace everything you filled in across all layers. Continue?'
          : 'Isso vai substituir tudo o que você preencheu em todas as camadas. Continuar?'
      )
    ) {
      return;
    }
    action();
  };

  const setConfig = useSpringCakeStore((s) => s.setConfig);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const { config } = useSpringCakeStore.getState();
    downloadText(
      `${projectSlug(config.projectName)}.springcake.json`,
      serializeConfig(config),
      'application/json'
    );
  };

  const handleImport = async (file: File) => {
    const imported = parseConfigFile(await file.text().catch(() => ''));
    if (!imported) {
      window.alert(
        en
          ? 'This is not a SpringCake configuration file. Nothing was changed.'
          : 'Este não é um arquivo de configuração do SpringCake. Nada foi alterado.'
      );
      return;
    }
    replaceConfig(() => {
      setConfig(imported.config);
      if (imported.ignored.length > 0) {
        window.alert(
          (en
            ? 'Imported. These fields were missing or invalid and use defaults or only their valid values: '
            : 'Importado. Estes campos estavam ausentes ou inválidos e usam o padrão ou só os valores válidos: ') +
            imported.ignored.join(', ')
        );
      }
    });
  };

  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isOnline = ollama.status === 'online';
  const isChecking = ollama.status === 'checking';

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-md transition-colors dark:border-[#27272A] dark:bg-[#09090B]/95">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-[#6366F1] dark:bg-indigo-500/15">
          <CakeSlice className="h-4 w-4" strokeWidth={2} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            SpringCake
          </span>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
            v{__APP_VERSION__}
          </span>
        </div>
        <span className="hidden text-xs text-zinc-500 xl:inline">
          · {en ? 'Layered Full-Stack Architecture' : 'Arquitetura Full-Stack em Camadas'}
        </span>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Ollama Status Indicator + Popover/Tooltip */}
        <div ref={popoverRef} className="relative">
          <div className="flex items-center overflow-hidden rounded-md border border-zinc-200 bg-zinc-100/80 dark:border-[#27272A] dark:bg-[#18181B]">
            <button
              type="button"
              onClick={() => setPopoverOpen((prev) => !prev)}
              className="group flex items-center gap-2 px-2.5 py-1.5 text-xs transition-colors hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70"
              title={
                isOnline
                  ? en
                    ? `Ollama Online (${ollama.models.length} models)`
                    : `Ollama Online (${ollama.models.length} modelos)`
                  : en
                    ? 'Ollama Offline — Click for instructions'
                    : 'Ollama Offline — Clique para ver instruções'
              }
            >
              <span className="relative flex h-2 w-2">
                {isOnline && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-60" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isChecking
                      ? 'bg-amber-400'
                      : isOnline
                        ? 'bg-[#10B981]'
                        : 'bg-zinc-400 dark:bg-zinc-500'
                  }`}
                />
              </span>
              <span className="font-medium text-zinc-700 dark:text-zinc-200">
                Ollama:{' '}
                <span
                  className={
                    isChecking
                      ? 'text-amber-600 dark:text-amber-300'
                      : isOnline
                        ? 'text-emerald-600 dark:text-[#10B981]'
                        : 'text-zinc-500 dark:text-zinc-400'
                  }
                >
                  {isChecking
                    ? en
                      ? 'Checking...'
                      : 'Verificando...'
                    : isOnline
                      ? `Online (${ollama.models.length})`
                      : 'Offline'}
                </span>
              </span>
              {isOnline ? (
                <ChevronDown className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              ) : (
                <Info className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void ollama.refresh()}
              disabled={isChecking}
              title={
                en
                  ? 'Re-check local Ollama connection'
                  : 'Reverificar conexão com Ollama local'
              }
              className="border-l border-zinc-200 px-2 py-1.5 text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 disabled:opacity-50 dark:border-[#27272A] dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isChecking ? 'animate-spin' : ''}`}
              />
            </button>
          </div>

          {/* Popover Panel */}
          {popoverOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-lg border border-zinc-200 bg-white p-3.5 shadow-xl shadow-zinc-900/10 dark:border-[#27272A] dark:bg-[#18181B] dark:shadow-black/60">
              {isOnline ? (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {en ? 'Detected Models' : 'Modelos Detectados'} ({ollama.models.length})
                    </span>
                    <span className="font-mono text-[10px] text-emerald-600 dark:text-[#10B981]">
                      localhost:11434
                    </span>
                  </div>
                  {ollama.models.length === 0 ? (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {en
                        ? 'Ollama is online, but no models have been pulled yet. Run '
                        : 'Ollama está online, mas nenhum modelo foi baixado ainda. Execute '}
                      <code className="font-mono text-zinc-900 dark:text-zinc-200">
                        ollama pull qwen3-coder:30b
                      </code>
                      .
                    </p>
                  ) : (
                    <ul className="max-h-56 space-y-1 overflow-y-auto pr-1">
                      {ollama.models.map((m) => (
                        <li
                          key={m.name}
                          className="flex items-center justify-between rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-mono text-[11px] dark:border-[#27272A]/80 dark:bg-[#09090B]/70"
                        >
                          <span className="truncate text-zinc-800 dark:text-zinc-200">
                            {m.name}
                          </span>
                          <span className="ml-2 shrink-0 text-[10px] text-zinc-500">
                            {formatModelSize(m.size)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    <Info className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                    {en
                      ? 'Local Ollama Offline or Blocked by CORS'
                      : 'Ollama Local Offline ou Bloqueado por CORS'}
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {en
                      ? 'To connect the browser directly to the local Ollama API ('
                      : 'Para conectar o navegador diretamente à API local do Ollama ('}
                    <code className="font-mono text-zinc-800 dark:text-zinc-300">
                      http://localhost:11434
                    </code>
                    {en
                      ? '), start the service with:'
                      : '), inicie o serviço com:'}
                  </p>
                  <pre className="overflow-x-auto rounded-md border border-zinc-200 bg-zinc-950 p-2 font-mono text-[11px] text-[#10B981] dark:border-[#27272A] dark:bg-[#09090B]">
                    {ollamaServeCommand()}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => replaceConfig(loadEcommerceExample)}
          className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-indigo-500/50 hover:bg-indigo-50 hover:text-indigo-700 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-200 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-200"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#6366F1]" />
          <span className="hidden sm:inline">
            {en ? 'Load Example (E-commerce)' : 'Carregar Exemplo (E-commerce)'}
          </span>
          <span className="sm:hidden">{en ? 'Example' : 'Exemplo'}</span>
        </button>

        <button
          type="button"
          onClick={() => replaceConfig(resetAll)}
          className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:border-rose-500/40 hover:bg-rose-50 hover:text-rose-600 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          title={en ? 'Clear all layers' : 'Limpar todas as camadas'}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{en ? 'Clear' : 'Limpar'}</span>
        </button>

        {/* Export / import configuration */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ''; // allows picking the same file again
            if (file) void handleImport(file);
          }}
        />
        {[
          {
            label: en ? 'Import configuration (JSON)' : 'Importar configuração (JSON)',
            Icon: FileUp,
            onClick: () => fileInputRef.current?.click(),
          },
          {
            label: en ? 'Export configuration (JSON)' : 'Exportar configuração (JSON)',
            Icon: FileDown,
            onClick: handleExport,
          },
        ].map(({ label, Icon, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}

        {/* Language Toggle (PT / EN) */}
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={en ? 'Switch to Portuguese' : 'Mudar para Inglês'}
          title={en ? 'Switch to Portuguese (PT-BR)' : 'Mudar para Inglês (EN)'}
          className="flex h-8 items-center justify-center rounded-md border border-zinc-200 bg-white px-2 font-mono text-[11px] font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          {en ? 'EN' : 'PT'}
        </button>

        {/* Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark'
              ? en
                ? 'Switch to light theme'
                : 'Alternar para tema claro'
              : en
                ? 'Switch to dark theme'
                : 'Alternar para tema escuro'
          }
          title={
            theme === 'dark'
              ? en
                ? 'Switch to light theme'
                : 'Alternar para tema claro'
              : en
                ? 'Switch to dark theme'
                : 'Alternar para tema escuro'
          }
          className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-indigo-600" />
          )}
        </button>
      </div>
    </header>
  );
}
