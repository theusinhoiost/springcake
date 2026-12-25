import { Sparkles } from 'lucide-react';
import {
  ASSET_OPTIONS,
  ASSET_RULES_MODES,
  ICON_LIBRARIES,
  IMAGE_VISUAL_STYLES,
  PHOTO_SOURCES,
} from '../../constants/presets';
import { translateOption } from '../../i18n/translations';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import { resolveAssetRules } from '../../utils/assetRules';
import { derivePromptFacts } from '../../utils/promptFacts';
import {
  CheckboxCard,
  FieldLabel,
  inputClassName,
  SectionCard,
  SegmentedControl,
  ToggleSwitch,
} from '../ui/FormControls';

export function Layer4Decoration() {
  const config = useSpringCakeStore((s) => s.config);
  const updateConfig = useSpringCakeStore((s) => s.updateConfig);
  const toggleAsset = useSpringCakeStore((s) => s.toggleAsset);
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';
  const optLabel = (v: string) => translateOption(v, language);

  const rules = resolveAssetRules(config);
  const manual = config.assetRulesMode === 'Manual';
  const inPrompt = derivePromptFacts(config).includeAssets;

  const activeRules = [
    rules.iconPackage
      ? `${en ? 'Icons via' : 'Ícones via'} ${rules.iconPackage}.`
      : en
        ? 'Icon library chosen by the AI, used consistently.'
        : 'Biblioteca de ícones escolhida pela IA, usada de forma consistente.',
    rules.inlineSvg
      ? `${en ? 'Logos and empty states as inline SVG in your palette' : 'Logos e empty states em SVG inline na sua paleta'} (${config.primaryColor} / ${config.backgroundColor}).`
      : en
        ? 'Logos and illustrations as files in public/images/.'
        : 'Logos e ilustrações como arquivos em public/images/.',
    {
      Unsplash: en ? 'Sample photos from Unsplash.' : 'Fotos de exemplo do Unsplash.',
      'Arquivos locais': en
        ? 'Photos as local files in public/images/.'
        : 'Fotos como arquivos locais em public/images/.',
      'Sem fotos': en ? 'No photos in the UI.' : 'Interface sem fotos.',
    }[rules.photos],
    rules.imagePrompts
      ? en
        ? `Final section with English prompts (Imagen / Midjourney) for the selected assets: ${config.requiredAssets.length}.`
        : `Seção final com prompts em inglês (Imagen / Midjourney) para os assets marcados: ${config.requiredAssets.length}.`
      : en
        ? 'No image generation prompts.'
        : 'Sem prompts de geração de imagem.',
    ...(rules.custom ? [en ? 'Plus your own guidelines.' : 'Mais as suas próprias diretrizes.'] : []),
  ];

  return (
    <div className="space-y-4">
      <SectionCard
        title={en ? 'Image Art Direction' : 'Direção de Arte das Imagens'}
        description={
          en
            ? 'Defines the visual language for illustrations, banners, and image generation prompts.'
            : 'Define a linguagem visual para ilustrações, banners e prompts de geração de imagem.'
        }
      >
        <div>
          <FieldLabel
            label={en ? 'Image Visual Style' : 'Estilo Visual das Imagens'}
          />
          <SegmentedControl
            options={IMAGE_VISUAL_STYLES}
            value={config.imageStyle}
            onChange={(v) => updateConfig('imageStyle', v)}
            columns={2}
            getOptionLabel={optLabel}
          />
        </div>
      </SectionCard>

      <SectionCard
        title={
          en ? 'Required Visual Assets' : 'Assets Visuais Necessários'
        }
        description={
          en
            ? 'Select the graphic elements the AI should create as SVG/Unsplash and detail in image prompts.'
            : 'Marque os elementos gráficos que a IA deve criar em SVG/Unsplash e detalhar em prompts de imagem.'
        }
      >
        <div className="grid grid-cols-1 gap-2">
          {ASSET_OPTIONS.map((asset) => (
            <CheckboxCard
              key={asset}
              label={optLabel(asset)}
              checked={config.requiredAssets.includes(asset)}
              onToggle={() => toggleAsset(asset)}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title={en ? 'Visual Guidelines in the Prompt' : 'Diretrizes Visuais no Prompt'}
        description={
          en
            ? 'Automatic uses the recommended rules. Manual lets you choose each one.'
            : 'Automático usa as regras recomendadas. Manual deixa você escolher cada uma.'
        }
      >
        <SegmentedControl
          options={ASSET_RULES_MODES}
          value={config.assetRulesMode}
          onChange={(v) => updateConfig('assetRulesMode', v)}
          columns={2}
          getOptionLabel={optLabel}
        />

        {manual && (
          <>
            <div>
              <FieldLabel label={en ? 'Icon Library' : 'Biblioteca de Ícones'} />
              <SegmentedControl
                options={ICON_LIBRARIES}
                value={config.iconLibrary}
                onChange={(v) => updateConfig('iconLibrary', v)}
                columns={3}
                getOptionLabel={optLabel}
              />
            </div>
            <div>
              <FieldLabel label={en ? 'Sample Photos' : 'Fotos de Exemplo'} />
              <SegmentedControl
                options={PHOTO_SOURCES}
                value={config.photoSource}
                onChange={(v) => updateConfig('photoSource', v)}
                columns={3}
                getOptionLabel={optLabel}
              />
            </div>
            <div className="space-y-2">
              <ToggleSwitch
                label={en ? 'Inline SVGs' : 'SVGs inline'}
                description={
                  en
                    ? 'The AI draws logos and empty states in code. Off: it references image files.'
                    : 'A IA desenha logos e empty states no código. Desligado: referencia arquivos de imagem.'
                }
                checked={config.useInlineSvg}
                onChange={(v) => updateConfig('useInlineSvg', v)}
              />
              <ToggleSwitch
                label={
                  en
                    ? 'Image prompts (Imagen / Midjourney)'
                    : 'Prompts de imagem (Imagen / Midjourney)'
                }
                description={
                  en
                    ? 'Final section with one English prompt per selected asset.'
                    : 'Seção final com um prompt em inglês para cada asset marcado.'
                }
                checked={config.useImagePrompts}
                onChange={(v) => updateConfig('useImagePrompts', v)}
              />
            </div>
            <div>
              <FieldLabel
                htmlFor="custom-asset-rules"
                label={en ? 'Your Own Guidelines' : 'Suas Próprias Diretrizes'}
                hint={en ? 'Optional' : 'Opcional'}
              />
              <textarea
                id="custom-asset-rules"
                rows={3}
                value={config.customAssetRules}
                onChange={(e) => updateConfig('customAssetRules', e.target.value)}
                placeholder={
                  en
                    ? 'e.g. Use the logo at /brand/logo.svg; no illustrations of people...'
                    : 'Ex.: Usar o logo em /brand/logo.svg; sem ilustrações de pessoas...'
                }
                className={`${inputClassName} resize-none leading-relaxed`}
              />
            </div>
          </>
        )}

        <div className="rounded-md border border-indigo-500/25 bg-indigo-50 p-3 dark:bg-indigo-500/5">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-200">
            <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
            {inPrompt
              ? en
                ? 'What goes into the prompt'
                : 'O que entra no prompt'
              : en
                ? 'Not in the prompt: the current scope has no visual assets'
                : 'Fora do prompt: o escopo atual não inclui assets visuais'}
          </div>
          {inPrompt && (
            <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {activeRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
