import { STANDARD_PAGES } from '../../constants/presets';
import { translateOption } from '../../i18n/translations';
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
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';

  return (
    <div className="space-y-4">
      <SectionCard
        title={en ? 'Standard Pages' : 'Páginas Padrão'}
        description={
          en
            ? 'Select the base screens that compose the application navigation.'
            : 'Selecione as telas base que compõem a navegação da aplicação.'
        }
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {STANDARD_PAGES.map((page) => (
            <CheckboxCard
              key={page}
              label={translateOption(page, language)}
              checked={config.standardPages.includes(page)}
              onToggle={() => toggleStandardPage(page)}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title={en ? 'Specific Screen Flows' : 'Fluxos Específicos de Tela'}
        description={
          en
            ? 'Describe key interactions, drawers, nested wizards, filters, or desired charts.'
            : 'Descreva interações chave, drawers, wizards internos, filtros ou gráficos desejados.'
        }
      >
        <div>
          <FieldLabel
            htmlFor="custom-flows"
            label={
              en
                ? 'Custom Journeys & Interactions'
                : 'Jornadas & Interações Customizadas'
            }
            hint={
              en
                ? 'Optional — the more specific, the better the result'
                : 'Opcional — quanto mais específico, melhor o resultado'
            }
          />
          <textarea
            id="custom-flows"
            rows={6}
            value={config.customFlows}
            onChange={(e) => updateConfig('customFlows', e.target.value)}
            placeholder={
              en
                ? '- Table with instant search, status filters, and CSV export\n- Quick-create side drawer without leaving the listing\n- Audit timeline on the detail screen'
                : '- Tabela com busca instantânea, filtros por status e exportação CSV\n- Drawer lateral de criação rápida sem sair da listagem\n- Timeline de auditoria na tela de detalhes'
            }
            className={`${inputClassName} resize-none leading-relaxed`}
          />
        </div>
      </SectionCard>
    </div>
  );
}
