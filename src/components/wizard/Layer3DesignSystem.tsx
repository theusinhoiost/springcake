import { Check, Eye } from 'lucide-react';
import { THEME_PRESETS } from '../../constants/presets';
import { getPresetDescription, translateOption } from '../../i18n/translations';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import {
  FieldLabel,
  inputClassName,
  SectionCard,
  SegmentedControl,
} from '../ui/FormControls';

export function Layer3DesignSystem() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const rightTab = useSpringCakeStore((s) => s.rightTab);
  const setRightTab = useSpringCakeStore((s) => s.setRightTab);
  const applyThemePreset = useSpringCakeStore((s) => s.applyThemePreset);
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';
  const optLabel = (v: string) => translateOption(v, language);

  return (
    <div className="space-y-4">
      {rightTab !== 'preview' && (
        <button
          type="button"
          onClick={() => setRightTab('preview')}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-indigo-500/40 bg-indigo-50 py-2 text-xs font-medium text-indigo-700 transition-colors hover:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-200"
        >
          <Eye className="h-3.5 w-3.5" />
          {en ? 'Show live preview' : 'Ver prévia ao vivo'}
        </button>
      )}
      <SectionCard
        title={en ? 'Theme Presets (1 Click)' : 'Presets de Tema (1 Clique)'}
        description={
          en
            ? 'Automatically fills palette, surface, typography, and border style.'
            : 'Preenche automaticamente paleta, superfície, tipografia e estilo de bordas.'
        }
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {THEME_PRESETS.map((preset) => {
            const active = config.themePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyThemePreset(preset.id)}
                className={`group relative flex flex-col rounded-lg border p-3 text-left transition-all ${
                  active
                    ? 'border-[#6366F1] bg-indigo-50 ring-1 ring-indigo-500/30 dark:bg-indigo-500/10'
                    : 'border-zinc-200 bg-zinc-50/70 hover:border-zinc-300 dark:border-[#27272A] dark:bg-[#09090B]/70 dark:hover:border-zinc-600'
                }`}
              >
                {/* Mini Theme Preview Bar */}
                <div
                  className="mb-2.5 flex h-10 w-full items-center justify-between rounded-md border border-black/20 px-2.5"
                  style={{ backgroundColor: preset.backgroundColor }}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-4 w-8 rounded-sm border border-black/15 shadow-sm"
                      style={{ backgroundColor: preset.cardColor }}
                    />
                    <span
                      className="h-4 w-4 rounded-sm"
                      style={{ backgroundColor: preset.primaryColor }}
                    />
                  </div>
                  <span
                    className="font-mono text-[10px] font-medium"
                    style={{
                      color: preset.isDark ? '#E4E4E7' : '#18181B',
                    }}
                  >
                    {preset.fontFamily}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {preset.name}
                  </span>
                  {active && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#6366F1] text-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                  {getPresetDescription(preset.id, preset.description, language)}
                </p>
                <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-zinc-500">
                  <span>BG {preset.backgroundColor}</span>
                  <span>·</span>
                  <span>PRI {preset.primaryColor}</span>
                </div>
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard
        title={
          en ? 'Manual Token Customization' : 'Customização Manual de Tokens'
        }
        description={
          en
            ? 'Fine-tune exact colors, font, border radius, and shell layout.'
            : 'Ajuste cores exatas, fonte, raios de borda e estrutura do shell.'
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel
              label={en ? 'Primary Color' : 'Cor Primária'}
              hint="Hex + Color Picker"
            />
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={
                  /^#[0-9A-Fa-f]{6}$/.test(config.primaryColor)
                    ? config.primaryColor
                    : '#6366F1'
                }
                onChange={(e) =>
                  updateConfig('primaryColor', e.target.value.toUpperCase())
                }
                aria-label={en ? 'Select primary color' : 'Selecionar cor primária'}
                className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-zinc-200 bg-white p-1 dark:border-[#27272A] dark:bg-[#09090B]"
              />
              <input
                type="text"
                value={config.primaryColor}
                onChange={(e) => updateConfig('primaryColor', e.target.value)}
                placeholder="#6366F1"
                className={`${inputClassName} font-mono uppercase`}
              />
            </div>
          </div>

          <div>
            <FieldLabel
              label={en ? 'Background Color' : 'Cor de Fundo'}
              hint={en ? 'Main canvas' : 'Canvas principal'}
            />
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={
                  /^#[0-9A-Fa-f]{6}$/.test(config.backgroundColor)
                    ? config.backgroundColor
                    : '#09090B'
                }
                onChange={(e) =>
                  updateConfig('backgroundColor', e.target.value.toUpperCase())
                }
                aria-label={en ? 'Select background color' : 'Selecionar cor de fundo'}
                className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-zinc-200 bg-white p-1 dark:border-[#27272A] dark:bg-[#09090B]"
              />
              <input
                type="text"
                value={config.backgroundColor}
                onChange={(e) =>
                  updateConfig('backgroundColor', e.target.value)
                }
                placeholder="#09090B"
                className={`${inputClassName} font-mono uppercase`}
              />
            </div>
          </div>

          <div>
            <FieldLabel
              label={en ? 'Surface / Card Color' : 'Cor de Superfície / Card'}
            />
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={
                  /^#[0-9A-Fa-f]{6}$/.test(config.cardColor)
                    ? config.cardColor
                    : '#18181B'
                }
                onChange={(e) =>
                  updateConfig('cardColor', e.target.value.toUpperCase())
                }
                aria-label={en ? 'Select card color' : 'Selecionar cor do card'}
                className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-zinc-200 bg-white p-1 dark:border-[#27272A] dark:bg-[#09090B]"
              />
              <input
                type="text"
                value={config.cardColor}
                onChange={(e) => updateConfig('cardColor', e.target.value)}
                placeholder="#18181B"
                className={`${inputClassName} font-mono uppercase`}
              />
            </div>
          </div>

          <div>
            <FieldLabel
              label={en ? 'Primary Typography' : 'Tipografia Principal'}
            />
            <input
              type="text"
              value={config.fontFamily}
              onChange={(e) => updateConfig('fontFamily', e.target.value)}
              placeholder="Inter, Plus Jakarta Sans, DM Sans..."
              className={inputClassName}
            />
          </div>
        </div>

        <div>
          <FieldLabel label={en ? 'Border Style' : 'Estilo de Bordas'} />
          <SegmentedControl
            options={[
              'Arredondadas 12px',
              'Suaves 6px',
              'Retas 0px',
            ] as const}
            value={config.borderStyle}
            onChange={(v) => updateConfig('borderStyle', v)}
            columns={3}
            getOptionLabel={optLabel}
          />
        </div>

        <div>
          <FieldLabel label={en ? 'Layout Structure' : 'Estrutura de Layout'} />
          <SegmentedControl
            options={[
              'Sidebar Fixa + Header',
              'Top Navbar Minimalista',
            ] as const}
            value={config.layoutStyle}
            onChange={(v) => updateConfig('layoutStyle', v)}
            columns={2}
            getOptionLabel={optLabel}
          />
        </div>
      </SectionCard>
    </div>
  );
}
