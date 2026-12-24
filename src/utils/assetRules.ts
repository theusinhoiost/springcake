import type { AppLanguage } from '../store/useSpringCakeStore';
import type { IconLibrary, PhotoSource, SpringCakeConfig } from '../types/springcake';

export interface AssetRules {
  /** npm package for the chosen framework, or null when the AI picks one. */
  iconPackage: string | null;
  inlineSvg: boolean;
  photos: PhotoSource;
  imagePrompts: boolean;
  custom: string;
}

const ICON_PACKAGES: Record<
  Exclude<IconLibrary, 'IA escolhe'>,
  { react: string; angular: string }
> = {
  Lucide: { react: 'lucide-react', angular: '@lucide/angular' },
  Heroicons: { react: '@heroicons/react', angular: '@ng-icons/heroicons' },
  Phosphor: { react: '@phosphor-icons/react', angular: '@ng-icons/phosphor-icons' },
  Tabler: { react: '@tabler/icons-react', angular: '@ng-icons/tabler-icons' },
};

/** Automatic mode ignores the manual choices, which stay saved for later. */
export function resolveAssetRules(config: SpringCakeConfig): AssetRules {
  const manual = config.assetRulesMode === 'Manual';
  const library = manual ? config.iconLibrary : 'Lucide';
  const platform = config.frontendFramework === 'Angular' ? 'angular' : 'react';
  return {
    iconPackage: library === 'IA escolhe' ? null : ICON_PACKAGES[library][platform],
    inlineSvg: manual ? config.useInlineSvg : true,
    photos: manual ? config.photoSource : 'Unsplash',
    imagePrompts:
      config.requiredAssets.length > 0 && (manual ? config.useImagePrompts : true),
    custom: manual ? config.customAssetRules.trim() : '',
  };
}

/** Prompt lines for icons, SVGs, photos and the user's own rules. */
export function assetRuleLines(
  config: SpringCakeConfig,
  rules: AssetRules,
  language: AppLanguage
): string[] {
  const en = language === 'en';
  const palette = `\`${config.primaryColor}\`, \`${config.cardColor}\`, \`${config.backgroundColor}\``;
  const lines: string[] = [];

  if (rules.iconPackage) {
    const stroke =
      rules.iconPackage === 'lucide-react' ? ' `strokeWidth={1.75}`' : null;
    lines.push(
      en
        ? `- **Icon Library (Mandatory):** Exclusively use \`${rules.iconPackage}\` for all UI icons, with consistent${stroke ?? ' size and weight'} and optical alignment.`
        : `- **Biblioteca de Ícones (Obrigatória):** Utilize exclusivamente \`${rules.iconPackage}\` para todos os ícones de interface, com ${stroke ? `${stroke.trim()} consistente` : 'tamanho e peso consistentes'} e alinhamento óptico.`
    );
  } else {
    lines.push(
      en
        ? '- **Icon Library:** Choose a single icon library suited to the framework and use it consistently across the whole UI.'
        : '- **Biblioteca de Ícones:** Escolha uma única biblioteca de ícones adequada ao framework e use-a de forma consistente em toda a interface.'
    );
  }

  if (rules.inlineSvg) {
    lines.push(
      en
        ? `- **Palette-Matched Inline SVGs:** For logos, brand marks, and Empty State illustrations, generate **clean, optimized, self-contained inline SVG code**, strictly using the project palette (${palette}) with no broken external file dependencies.`
        : `- **SVGs Inline na Paleta do Projeto:** Para logos, marcas e ilustrações de Empty State, gere **código SVG inline limpo, otimizado e autocontido**, utilizando estritamente as cores da paleta (${palette}) sem depender de arquivos externos quebrados.`
    );
  } else {
    lines.push(
      en
        ? '- **Logos & Illustrations:** Do not draw SVGs in code. Reference files in `public/images/` with descriptive names and `alt` text, and list the expected files and dimensions.'
        : '- **Logos & Ilustrações:** Não desenhe SVGs no código. Referencie arquivos em `public/images/` com nomes descritivos e texto `alt`, e liste os arquivos e dimensões esperados.'
    );
  }

  const photoLines: Record<PhotoSource, [pt: string, en: string]> = {
    Unsplash: [
      '- **Fotografias de Exemplo:** Sempre que precisar de fotos realistas em cards, banners ou avatares no código, utilize **URLs reais e funcionais do Unsplash** (`https://images.unsplash.com/photo-...` com parâmetros `?auto=format&fit=crop&w=...&q=80`), nunca URLs fictícias ou `placeholder.com`.',
      '- **Sample Photography:** Whenever realistic photos are needed in cards, banners, or avatars in code, use **real, working Unsplash URLs** (`https://images.unsplash.com/photo-...` with `?auto=format&fit=crop&w=...&q=80`), never fake URLs or `placeholder.com`.',
    ],
    'Arquivos locais': [
      '- **Fotografias de Exemplo:** Não use URLs externas. Referencie arquivos locais em `public/images/` com `alt` descritivo, cor de fundo da paleta enquanto o arquivo não existir, e liste os arquivos e dimensões esperados.',
      '- **Sample Photography:** Do not use external URLs. Reference local files in `public/images/` with descriptive `alt` text, a palette background color until the file exists, and list the expected files and dimensions.',
    ],
    'Sem fotos': [
      '- **Fotografias:** Não utilize fotos; componha a interface apenas com tipografia, cor e ícones.',
      '- **Photography:** Do not use photos; compose the UI with typography, color, and icons only.',
    ],
  };
  lines.push(photoLines[rules.photos][en ? 1 : 0]);

  if (rules.custom) {
    lines.push(
      `- **${en ? 'Additional Visual Guidelines' : 'Diretrizes Visuais Adicionais'}:**\n${rules.custom}`
    );
  }
  return lines;
}
