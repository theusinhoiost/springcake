import { useRef, useState } from 'react';
import {
  AlertCircle,
  Brain,
  Loader2,
  Plus,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  ollamaServeCommand,
  pickLightestModel,
  suggestEntitiesWithOllama,
} from '../../services/ollamaService';
import { translateOption } from '../../i18n/translations';
import { mergeEntities } from '../../utils/entities';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import type { OllamaStatusState } from '../../hooks/useOllamaStatus';
import {
  FieldLabel,
  inputClassName,
  SectionCard,
  SegmentedControl,
} from '../ui/FormControls';

interface Layer2DomainProps {
  ollama: OllamaStatusState;
}

export function Layer2Domain({ ollama }: Layer2DomainProps) {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const addEntity = useSpringCakeStore((s) => s.addEntity);
  const updateEntity = useSpringCakeStore((s) => s.updateEntity);
  const removeEntity = useSpringCakeStore((s) => s.removeEntity);
  const setEntities = useSpringCakeStore((s) => s.setEntities);
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';

  const [isSuggesting, setIsSuggesting] = useState(false);
  const [aiThinking, setAiThinking] = useState('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const lightModel = pickLightestModel(ollama.models);

  const handleSuggestEntities = async () => {
    setAiError(null);
    setAiNote(null);

    if (ollama.status !== 'online' || !lightModel) {
      setAiError(
        en
          ? `Local Ollama is offline or has no models installed. Start with: ${ollamaServeCommand()}`
          : `Ollama local offline ou sem modelos instalados. Inicie com: ${ollamaServeCommand()}`
      );
      return;
    }

    if (!config.projectName.trim() && !config.projectDescription.trim()) {
      setAiError(
        en
          ? 'Fill in the Project Name or Description in Layer 1 (Base & Stack) so the AI can suggest coherent entities.'
          : 'Preencha o Nome ou a Descrição do Projeto na Camada 1 (Base & Stack) para a IA sugerir entidades coerentes.'
      );
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setAiThinking('');
    setIsSuggesting(true);

    try {
      const suggested = await suggestEntitiesWithOllama({
        projectName: config.projectName,
        projectDescription: config.projectDescription,
        model: lightModel,
        language,
        signal: controller.signal,
        onThinking: (chunk) => {
          setAiThinking((prev) => prev + chunk);
        },
      });
      // Read the latest entities: the user may have edited them while waiting
      const current = useSpringCakeStore.getState().config.entities;
      const merged = mergeEntities(current, suggested);
      const kept = mergeEntities(current, []).length;
      const added = merged.length - kept;
      setEntities(merged);
      setAiNote(
        en
          ? `${added} entities added via ${lightModel}. Existing ones were kept; edit freely below.`
          : `${added} entidades adicionadas via ${lightModel}. As existentes foram mantidas; edite livremente abaixo.`
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setAiNote(en ? 'Suggestion aborted.' : 'Sugestão interrompida.');
      } else {
        setAiError(
          err instanceof Error
            ? err.message
            : en
              ? 'Could not generate entity suggestions.'
              : 'Não foi possível gerar sugestões de entidades.'
        );
      }
    } finally {
      setIsSuggesting(false);
      abortRef.current = null;
    }
  };

  const handleAbort = () => {
    abortRef.current?.abort();
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title={en ? 'Domain Entities' : 'Entidades do Domínio'}
        description={
          en
            ? 'Model entities, typed attributes, and JPA/Mongo relationships.'
            : 'Modele entidades, atributos tipados e relacionamentos JPA/Mongo.'
        }
        action={
          isSuggesting ? (
            <button
              type="button"
              onClick={handleAbort}
              className="flex items-center gap-1.5 rounded-md border border-rose-500/50 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25"
            >
              <Square className="h-3 w-3 fill-current" />
              {en ? 'Stop' : 'Parar'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleSuggestEntities()}
              title={
                lightModel
                  ? en
                    ? `Will use detected lightweight model: ${lightModel}`
                    : `Usará o modelo leve detectado: ${lightModel}`
                  : en
                    ? 'Requires local Ollama running'
                    : 'Requer Ollama local rodando'
              }
              className="flex items-center gap-1.5 rounded-md border border-indigo-500/40 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition-all hover:border-indigo-500 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/25"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
              {en ? 'Suggest Entities with AI' : 'Sugerir Entidades com IA'}
            </button>
          )
        }
      >
        {isSuggesting && (
          <div className="space-y-2 rounded-md border border-indigo-500/30 bg-indigo-50 p-3 text-xs text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">
            <div className="flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6366F1]" />
              <span>
                {en ? 'Querying local model ' : 'Consultando modelo local '}
                <code className="font-mono font-semibold">{lightModel}</code>{' '}
                {en ? 'based on Layer 1...' : 'com base na Camada 1...'}
              </span>
            </div>
            {aiThinking && (
              <div className="max-h-32 overflow-y-auto rounded border border-indigo-500/25 bg-white/80 p-2 dark:bg-[#09090B]/70">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
                  <Brain className="h-3 w-3 animate-pulse" />
                  {en ? 'Thinking about entities...' : 'Pensando nas entidades...'}
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-[10px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {aiThinking}
                </pre>
              </div>
            )}
          </div>
        )}

        {aiError && (
          <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500 dark:text-amber-400" />
            <span>{aiError}</span>
          </div>
        )}

        {aiNote && !aiError && !isSuggesting && (
          <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-[#10B981]" />
            <span>{aiNote}</span>
          </div>
        )}

        <div className="space-y-3">
          {config.entities.map((entity, index) => (
            <div
              key={entity.id}
              className="rounded-md border border-zinc-200 bg-zinc-50/80 p-3 transition-colors hover:border-zinc-300 dark:border-[#27272A] dark:bg-[#09090B]/70 dark:hover:border-zinc-700"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {en ? `Entity #${index + 1}` : `Entidade #${index + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => removeEntity(entity.id)}
                  className="rounded p-1 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  title={en ? 'Remove entity' : 'Remover entidade'}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <FieldLabel label={en ? 'Entity Name' : 'Nome da Entidade'} />
                  <input
                    type="text"
                    value={entity.name}
                    onChange={(e) =>
                      updateEntity(entity.id, 'name', e.target.value)
                    }
                    placeholder={
                      en
                        ? 'e.g. Product, Order, Customer'
                        : 'Ex.: Produto, Pedido, Cliente'
                    }
                    className={inputClassName}
                  />
                </div>
                <div>
                  <FieldLabel label={en ? 'Relationships' : 'Relacionamentos'} />
                  <input
                    type="text"
                    value={entity.relationships}
                    onChange={(e) =>
                      updateEntity(entity.id, 'relationships', e.target.value)
                    }
                    placeholder={
                      en
                        ? 'e.g. 1:N with Order, N:1 with Category'
                        : 'Ex.: 1:N com Pedido, N:1 com Categoria'
                    }
                    className={inputClassName}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label={en ? 'Fields (Name: Type)' : 'Campos (Nome: Tipo)'} />
                  <input
                    type="text"
                    value={entity.fields}
                    onChange={(e) =>
                      updateEntity(entity.id, 'fields', e.target.value)
                    }
                    placeholder={
                      en
                        ? 'e.g. id: UUID, name: String, price: BigDecimal, active: Boolean'
                        : 'Ex.: id: UUID, nome: String, preco: BigDecimal, ativo: Boolean'
                    }
                    className={`${inputClassName} font-mono text-[11px]`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addEntity}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 bg-zinc-50/60 py-2 text-xs font-medium text-zinc-600 transition-colors hover:border-indigo-500/60 hover:bg-indigo-50 hover:text-indigo-700 dark:border-[#27272A] dark:bg-[#09090B]/40 dark:text-zinc-400 dark:hover:bg-indigo-500/5 dark:hover:text-indigo-200"
        >
          <Plus className="h-3.5 w-3.5" />
          {en ? 'Add Entity' : 'Adicionar Entidade'}
        </button>
      </SectionCard>

      <SectionCard
        title={
          en ? 'Business Rules & Security' : 'Regras de Negócio & Segurança'
        }
        description={
          en
            ? 'Critical invariants, concurrency control, and authentication strategy.'
            : 'Invariantes críticas, controle de concorrência e estratégia de autenticação.'
        }
      >
        <div>
          <FieldLabel
            htmlFor="business-rules"
            label={
              en ? 'Critical Business Rules' : 'Regras de Negócio Críticas'
            }
            hint={
              en
                ? 'Constraints, calculations, locks, and transactions'
                : 'Restrições, cálculos, bloqueios e transações'
            }
          />
          <textarea
            id="business-rules"
            rows={4}
            value={config.businessRules}
            onChange={(e) => updateConfig('businessRules', e.target.value)}
            placeholder={
              en
                ? 'e.g. Prevent checkout without available stock using optimistic locking (@Version); only ADMIN role can approve refunds...'
                : 'Ex.: Impedir venda sem estoque disponível usando lock otimista (@Version); apenas perfil ADMIN pode aprovar reembolsos...'
            }
            className={`${inputClassName} resize-none leading-relaxed`}
          />
        </div>

        <div>
          <FieldLabel label={en ? 'Authentication' : 'Autenticação'} />
          <SegmentedControl
            options={['Nenhuma', 'JWT Stateless', 'OAuth2 / Keycloak'] as const}
            value={config.authType}
            onChange={(v) => updateConfig('authType', v)}
            columns={3}
            getOptionLabel={(v) => translateOption(v, language)}
          />
        </div>
      </SectionCard>
    </div>
  );
}
