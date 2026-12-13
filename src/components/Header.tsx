import { useEffect, useRef, useState } from 'react';
import {
  CakeSlice,
  ChevronDown,
  Info,
  Moon,
  RefreshCw,
  ShoppingBag,
  Sun,
  Trash2,
} from 'lucide-react';
import { formatModelSize } from '../services/ollamaService';
import { useSpringCakeStore } from '../store/useSpringCakeStore';
import type { OllamaStatusState } from '../hooks/useOllamaStatus';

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
            v1.1
          </span>
        </div>
        <span className="hidden text-xs text-zinc-500 lg:inline">
          · Arquitetura Full-Stack em Camadas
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
                  ? `Ollama Online (${ollama.models.length} modelos)`
                  : 'Ollama Offline — Clique para ver instruções de OLLAMA_ORIGINS="*"'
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
                    ? 'Verificando...'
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
              title="Reverificar conexão com Ollama local"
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
                      Modelos Detectados ({ollama.models.length})
                    </span>
                    <span className="font-mono text-[10px] text-emerald-600 dark:text-[#10B981]">
                      localhost:11434
                    </span>
                  </div>
                  {ollama.models.length === 0 ? (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Ollama está online, mas nenhum modelo foi baixado ainda.
                      Execute{' '}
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
                    Ollama Local Offline ou Bloqueado por CORS
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Para conectar o navegador diretamente à API local do Ollama (
                    <code className="font-mono text-zinc-800 dark:text-zinc-300">
                      http://localhost:11434
                    </code>
                    ), inicie o serviço liberando CORS com:
                  </p>
                  <pre className="overflow-x-auto rounded-md border border-zinc-200 bg-zinc-950 p-2 font-mono text-[11px] text-[#10B981] dark:border-[#27272A] dark:bg-[#09090B]">
                    OLLAMA_ORIGINS=&quot;*&quot; ollama serve
                  </pre>
                  <p className="text-[11px] text-zinc-500">
                    No Linux com systemd, defina{' '}
                    <code className="font-mono text-zinc-700 dark:text-zinc-300">
                      Environment=&quot;OLLAMA_ORIGINS=*&quot;
                    </code>{' '}
                    no override do serviço e reinicie o daemon.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={loadEcommerceExample}
          className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-indigo-500/50 hover:bg-indigo-50 hover:text-indigo-700 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-200 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-200"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#6366F1]" />
          <span className="hidden sm:inline">Carregar Exemplo (E-commerce)</span>
          <span className="sm:hidden">Exemplo</span>
        </button>

        <button
          type="button"
          onClick={resetAll}
          className="flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:border-rose-500/40 hover:bg-rose-50 hover:text-rose-600 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          title="Limpar todas as camadas"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Limpar</span>
        </button>

        {/* Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark'
              ? 'Alternar para tema claro'
              : 'Alternar para tema escuro'
          }
          title={
            theme === 'dark'
              ? 'Alternar para tema claro'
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
