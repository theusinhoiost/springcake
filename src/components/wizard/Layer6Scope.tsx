import { Check } from 'lucide-react';
import { DELIVERY_SCOPES } from '../../constants/presets';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import { SectionCard } from '../ui/FormControls';

export function Layer6Scope() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);

  return (
    <div className="space-y-4">
      <SectionCard
        title="Escopo Final de Entrega"
        description="Escolha exatamente o que a IA deve entregar ao receber o prompt gerado."
      >
        <div className="space-y-2.5">
          {DELIVERY_SCOPES.map((item) => {
            const active = config.deliveryScope === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => updateConfig('deliveryScope', item.value)}
                className={`flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-all ${
                  active
                    ? 'border-[#6366F1] bg-indigo-50 ring-1 ring-indigo-500/30 dark:bg-indigo-500/12'
                    : 'border-zinc-200 bg-zinc-50/70 hover:border-zinc-300 dark:border-[#27272A] dark:bg-[#09090B]/70 dark:hover:border-zinc-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </div>
                  <div className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.subtitle}
                  </div>
                </div>
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? 'border-[#6366F1] bg-[#6366F1] text-white'
                      : 'border-zinc-300 dark:border-zinc-600'
                  }`}
                >
                  {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
