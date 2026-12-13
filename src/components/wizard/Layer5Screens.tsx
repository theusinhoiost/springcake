import { STANDARD_PAGES } from '../../constants/presets';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import {
  CheckboxCard,
  FieldLabel,
  inputClassName,
  SectionCard,
} from '../ui/FormControls';

export function Layer5Screens() {
  const config = useSpringCakeStore((s) => s.config);
  const toggleStandardPage = useSpringCakeStore((s) => s.toggleStandardPage);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);

  return (
    <div className="space-y-4">
      <SectionCard
        title="Páginas Padrão"
        description="Selecione as telas base que compõem a navegação da aplicação."
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {STANDARD_PAGES.map((page) => (
            <CheckboxCard
              key={page}
              label={page}
              checked={config.standardPages.includes(page)}
              onToggle={() => toggleStandardPage(page)}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Fluxos Específicos de Tela"
        description="Descreva interações chave, drawers, wizards internos, filtros ou gráficos desejados."
      >
        <div>
          <FieldLabel
            htmlFor="custom-flows"
            label="Jornadas & Interações Customizadas"
            hint="Opcional — quanto mais específico, melhor o resultado"
          />
          <textarea
            id="custom-flows"
            rows={6}
            value={config.customFlows}
            onChange={(e) => updateConfig('customFlows', e.target.value)}
            placeholder="- Tabela com busca instantânea, filtros por status e exportação CSV&#10;- Drawer lateral de criação rápida sem sair da listagem&#10;- Timeline de auditoria na tela de detalhes"
            className={`${inputClassName} resize-none leading-relaxed`}
          />
        </div>
      </SectionCard>
    </div>
  );
}
