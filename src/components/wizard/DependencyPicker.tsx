import { useState } from 'react';
import { DEPENDENCIES } from '../../constants/dependencies';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import { automaticDependencies } from '../../utils/initializr';
import { CheckboxCard, FieldLabel, inputClassName, SectionCard } from '../ui/FormControls';
import { StarterDownload } from '../ui/StarterDownload';

const GROUP_LABELS: Record<string, { pt: string; en: string }> = {
  Dev: { pt: 'Desenvolvimento', en: 'Development' },
  Web: { pt: 'Web', en: 'Web' },
  Security: { pt: 'Segurança', en: 'Security' },
  Messaging: { pt: 'Mensageria', en: 'Messaging' },
  'I/O': { pt: 'Tarefas, E-mail & Busca', en: 'Jobs, Email & Search' },
  Cloud: { pt: 'Spring Cloud', en: 'Spring Cloud' },
  AI: { pt: 'Spring AI', en: 'Spring AI' },
};

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function DependencyPicker() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';
  const [query, setQuery] = useState('');

  const chosen = config.extraDependencies;
  const toggle = (id: string) =>
    updateConfig(
      'extraDependencies',
      chosen.includes(id) ? chosen.filter((d) => d !== id) : [...chosen, id]
    );

  const term = normalize(query.trim());
  const visible = DEPENDENCIES.filter((d) =>
    normalize(`${d.name} ${d.id} ${GROUP_LABELS[d.group][language]} ${d[language]}`).includes(term)
  );
  const groups = [...new Set(visible.map((d) => d.group))];

  return (
    <SectionCard
      title={en ? 'Dependencies & Base Project' : 'Dependências & Projeto Base'}
      description={
        en
          ? 'Like Spring Initializr: each dependency also adds a usage rule to the prompt.'
          : 'Como no Spring Initializr: cada dependência também adiciona uma regra de uso ao prompt.'
      }
    >
      <div>
        <FieldLabel
          label={en ? 'Already included by your choices' : 'Já incluídas pelas suas escolhas'}
        />
        <div className="flex flex-wrap gap-1.5">
          {automaticDependencies(config).map((id) => (
            <span
              key={id}
              className="rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300"
            >
              {id}
            </span>
          ))}
        </div>
      </div>

      <div>
        <FieldLabel
          htmlFor="dependency-search"
          label={en ? 'Add dependencies' : 'Adicionar dependências'}
          hint={en ? `Selected: ${chosen.length}` : `Selecionadas: ${chosen.length}`}
        />
        <input
          id="dependency-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={en ? 'Search: kafka, email, AI...' : 'Buscar: kafka, e-mail, IA...'}
          className={inputClassName}
        />
      </div>

      <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
        {groups.length === 0 && (
          <p className="text-xs text-zinc-500">
            {en ? 'No dependency found.' : 'Nenhuma dependência encontrada.'}
          </p>
        )}
        {groups.map((group) => (
          <div key={group}>
            <div className="mb-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {GROUP_LABELS[group][language]}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {visible
                .filter((d) => d.group === group)
                .map((d) => (
                  <CheckboxCard
                    key={d.id}
                    label={d.name}
                    checked={chosen.includes(d.id)}
                    onToggle={() => toggle(d.id)}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>

      <StarterDownload />
    </SectionCard>
  );
}
