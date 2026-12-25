import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { STANDARD_PAGES } from '../../constants/presets';
import { translateOption } from '../../i18n/translations';
import { useSpringCakeStore } from '../../store/useSpringCakeStore';
import type { StandardPage } from '../../types/springcake';
import { contrastRatio, isHexColor, readableTextOn } from '../../utils/color';
import { parseEntityFields, type EntityField } from '../../utils/entityFields';

/** Google Fonts we can load on demand; Inter and JetBrains Mono ship in index.html. */
const LOADABLE_FONTS = [
  'Plus Jakarta Sans', 'DM Sans', 'Poppins', 'Roboto', 'Open Sans', 'Lato',
  'Montserrat', 'Nunito', 'Manrope', 'Outfit', 'Sora', 'Work Sans',
  'Space Grotesk', 'IBM Plex Sans', 'Geist', 'Figtree', 'Playfair Display',
];
const BUNDLED_FONTS = ['Inter', 'JetBrains Mono'];

const findFont = (list: string[], family: string) =>
  list.find((f) => f.toLowerCase() === family.toLowerCase());

function usePreviewFont(family: string): boolean {
  const loadable = findFont(LOADABLE_FONTS, family);
  useEffect(() => {
    if (!loadable) return;
    const id = `preview-font-${loadable.replace(/ /g, '-')}`;
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${loadable.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`;
    document.head.appendChild(link);
  }, [loadable]);
  return Boolean(loadable || findFont(BUNDLED_FONTS, family));
}

/** Plausible value for a field, stable across renders. */
function sampleValue({ name, type }: EntityField, row: number, en: boolean): string {
  const t = type.toLowerCase();
  const options = type.match(/\(([^)]+)\)/)?.[1].split(',').map((o) => o.trim());
  if (options) return options[row % options.length];
  if (/decimal|double|float|money/.test(t)) {
    const value = [129.9, 74.5, 310, 58.25][row % 4];
    return value.toLocaleString(en ? 'en-US' : 'pt-BR', { minimumFractionDigits: 2 });
  }
  if (/int|long|short/.test(t)) return String([12, 48, 7, 31][row % 4]);
  if (/bool/.test(t)) return row % 3 === 2 ? (en ? 'No' : 'Não') : en ? 'Yes' : 'Sim';
  if (/date|time|instant/.test(t)) return en ? `03/1${row}/2026` : `1${row}/03/2026`;
  if (/mail/i.test(name)) return `${['ana', 'bruno', 'carla', 'davi'][row % 4]}@mail.com`;
  return `${name} ${row + 1}`;
}

export function DesignPreview() {
  const config = useSpringCakeStore((s) => s.config);
  const language = useSpringCakeStore((s) => s.language);
  const en = language === 'en';

  const [selectedPage, setSelectedPage] = useState<StandardPage>('Dashboard com KPIs');
  const pages =
    config.standardPages.length > 0
      ? STANDARD_PAGES.filter((p) => config.standardPages.includes(p))
      : STANDARD_PAGES;
  const page = pages.includes(selectedPage) ? selectedPage : pages[0];

  const family = config.fontFamily.trim() || 'Inter';
  const fontAvailable = usePreviewFont(family);

  // Half-typed hex values keep the preview usable instead of breaking it
  const bg = isHexColor(config.backgroundColor) ? config.backgroundColor : '#09090B';
  const card = isHexColor(config.cardColor) ? config.cardColor : '#18181B';
  const primary = isHexColor(config.primaryColor) ? config.primaryColor : '#6366F1';
  const onBg = readableTextOn(bg);
  const onCard = readableTextOn(card);
  const onPrimary = readableTextOn(primary);
  const line = `${onCard}22`;
  const radius = { 'Arredondadas 12px': 12, 'Suaves 6px': 6, 'Retas 0px': 0 }[
    config.borderStyle
  ];

  const projectName = config.projectName.trim() || (en ? 'Your Project' : 'Seu Projeto');
  const named = config.entities.filter((e) => e.name.trim());
  const entityNames =
    named.length > 0
      ? named.map((e) => e.name.trim()).slice(0, 5)
      : en
        ? ['Customers', 'Orders', 'Products']
        : ['Clientes', 'Pedidos', 'Produtos'];
  const parsed = parseEntityFields(named[0]?.fields ?? '').filter(
    (f) => f.name.toLowerCase() !== 'id'
  );
  const fields: EntityField[] =
    parsed.length > 0
      ? parsed
      : [
          { name: en ? 'name' : 'nome', type: 'String' },
          { name: 'email', type: 'String' },
          { name: en ? 'active' : 'ativo', type: 'Boolean' },
        ];

  const cardStyle: CSSProperties = {
    backgroundColor: card,
    color: onCard,
    border: `1px solid ${line}`,
    borderRadius: radius,
  };
  const primaryButton = (label: string, full = false) => (
    <span
      className={`inline-block px-3 py-1.5 text-center text-xs font-semibold ${full ? 'w-full' : ''}`}
      style={{ backgroundColor: primary, color: onPrimary, borderRadius: radius }}
    >
      {label}
    </span>
  );
  const input = (label: string, value: string) => (
    <div key={label} className="min-w-0">
      <div className="mb-1 text-[11px] font-medium">{label}</div>
      <div
        className="truncate px-2.5 py-1.5 text-xs"
        style={{
          backgroundColor: bg,
          color: onBg,
          border: `1px solid ${line}`,
          borderRadius: radius,
        }}
      >
        {value}
      </div>
    </div>
  );

  const table = (rows: number) => (
    <div className="overflow-hidden" style={cardStyle}>
      <table className="w-full table-fixed text-left text-[11px] tabular-nums">
        <thead>
          <tr>
            {fields.slice(0, 4).map((f, i) => (
              <th key={i} className="truncate px-3 py-2 font-semibold opacity-75">
                {f.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row} style={{ borderTop: `1px solid ${line}` }}>
              {fields.slice(0, 4).map((f, i) => (
                <td key={i} className="truncate px-3 py-2">
                  {sampleValue(f, row, en)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const heading = (title: string, action?: ReactNode) => (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="min-w-0 truncate text-lg font-semibold">{title}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );

  const content: Record<StandardPage, () => ReactNode> = {
    'Login / Registro': () => (
      <div className="mx-auto max-w-[260px] space-y-3 p-5" style={cardStyle}>
        <div className="text-base font-semibold">
          {en ? 'Sign in to' : 'Entrar em'} {projectName}
        </div>
        {input('E-mail', 'ana@mail.com')}
        {input(en ? 'Password' : 'Senha', '••••••••')}
        {primaryButton(en ? 'Sign in' : 'Entrar', true)}
      </div>
    ),
    'Dashboard com KPIs': () => (
      <>
        {heading('Dashboard')}
        <div className="mb-4 grid grid-cols-3 gap-3">
          {entityNames.slice(0, 3).map((name, i) => (
            <div key={i} className="min-w-0 p-3" style={cardStyle}>
              <div className="truncate text-[11px] opacity-75">{name}</div>
              <div className="mt-1 text-xl font-semibold tabular-nums">
                {[248, 1320, 86][i].toLocaleString(en ? 'en-US' : 'pt-BR')}
              </div>
            </div>
          ))}
        </div>
        <div className="mb-4 flex h-28 items-end gap-2 p-3" style={cardStyle}>
          {[45, 62, 38, 74, 58, 90, 70, 82].map((h, i) => (
            <div
              key={i}
              className="flex-1"
              style={{
                height: `${h}%`,
                backgroundColor: primary,
                borderRadius: `${radius / 3}px ${radius / 3}px 0 0`,
              }}
            />
          ))}
        </div>
        {table(2)}
      </>
    ),
    'Listagem / CRUD Principal': () => (
      <>
        {heading(entityNames[0], primaryButton(en ? 'Add new' : 'Adicionar'))}
        <div className="mb-3">{input(en ? 'Search' : 'Buscar', `${entityNames[0]}...`)}</div>
        {table(4)}
      </>
    ),
    'Página de Detalhes': () => (
      <>
        {heading(`${entityNames[0]} 1`, primaryButton(en ? 'Edit' : 'Editar'))}
        <dl className="grid grid-cols-2 gap-4 p-4" style={cardStyle}>
          {fields.slice(0, 8).map((f, i) => (
            <div key={i} className="min-w-0">
              <dt className="truncate text-[11px] opacity-75">{f.name}</dt>
              <dd className="mt-0.5 truncate text-xs font-medium">
                {sampleValue(f, 0, en)}
              </dd>
            </div>
          ))}
        </dl>
      </>
    ),
    'Configurações / Perfil': () => (
      <>
        {heading(en ? 'Settings' : 'Configurações')}
        <div className="space-y-3 p-4" style={cardStyle}>
          {input(en ? 'Full name' : 'Nome completo', 'Ana Souza')}
          {input('E-mail', 'ana@mail.com')}
          {primaryButton(en ? 'Save changes' : 'Salvar alterações')}
        </div>
      </>
    ),
  };

  const isSidebar = config.layoutStyle === 'Sidebar Fixa + Header';
  const navItems = ['Dashboard', ...entityNames];
  const activeNav = page === 'Dashboard com KPIs' ? 0 : page === 'Configurações / Perfil' ? -1 : 1;
  const nav = navItems.map((item, i) => (
    <div
      key={i}
      className="truncate px-2.5 py-1.5 text-[11px] font-medium"
      style={{
        borderRadius: radius,
        ...(i === activeNav ? { backgroundColor: primary, color: onPrimary } : {}),
      }}
    >
      {item}
    </div>
  ));
  const brand = (
    <div className="flex min-w-0 items-center gap-2 text-xs font-bold">
      <span
        className="h-5 w-5 shrink-0"
        style={{ backgroundColor: primary, borderRadius: radius / 2 }}
      />
      <span className="truncate">{projectName}</span>
    </div>
  );

  const body = <div className="min-w-0 flex-1 p-5">{content[page]()}</div>;
  const accentContrast = contrastRatio(primary, bg);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        role="group"
        aria-label={en ? 'Preview screen' : 'Tela da prévia'}
        className="flex shrink-0 flex-wrap gap-1.5 border-b border-zinc-200 bg-zinc-100/70 px-4 py-2 dark:border-[#27272A] dark:bg-[#18181B]/45"
      >
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === page}
            onClick={() => setSelectedPage(p)}
            className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
              p === page
                ? 'bg-[#6366F1] text-white'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {translateOption(p, language)}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {config.frontendFramework === 'Nenhum (Apenas API)' && (
          <p className="rounded-md border border-amber-500/40 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
            {en
              ? 'Layer 1 is set to API Only, so this design will not be in the prompt.'
              : 'A Camada 1 está em Apenas API, então este visual não entra no prompt.'}
          </p>
        )}

        <div
          data-testid="design-preview"
          className="overflow-hidden border border-zinc-300 shadow-lg dark:border-zinc-700"
          style={{
            backgroundColor: bg,
            color: onBg,
            borderRadius: Math.max(radius, 4),
            fontFamily: `${JSON.stringify(family)}, system-ui, sans-serif`,
          }}
        >
          {page === 'Login / Registro' ? (
            <div className="flex min-h-[420px] items-center p-5">
              <div className="w-full">{content[page]()}</div>
            </div>
          ) : isSidebar ? (
            <div className="flex min-h-[420px]">
              <div
                className="w-32 shrink-0 space-y-1 p-3 sm:w-40"
                style={{ backgroundColor: card, color: onCard, borderRight: `1px solid ${line}` }}
              >
                <div className="mb-4">{brand}</div>
                {nav}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div
                  className="flex justify-end px-5 py-2.5 text-[11px]"
                  style={{ backgroundColor: card, color: onCard, borderBottom: `1px solid ${line}` }}
                >
                  Ana Souza
                </div>
                {body}
              </div>
            </div>
          ) : (
            <div className="min-h-[420px]">
              <div
                className="flex items-center gap-4 px-5 py-2.5"
                style={{ backgroundColor: card, color: onCard, borderBottom: `1px solid ${line}` }}
              >
                {brand}
                <div className="flex min-w-0 flex-1 gap-1 overflow-hidden">{nav}</div>
              </div>
              {body}
            </div>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          {en
            ? 'Approximate preview with sample data. The AI-generated app may vary.'
            : 'Prévia aproximada, com dados de exemplo. O app gerado pela IA pode variar.'}{' '}
          {accentContrast < 3 &&
            (en
              ? `The primary color has low contrast with the background (${accentContrast.toFixed(1)}:1; 3:1 or more is recommended). `
              : `A cor primária tem pouco contraste com o fundo (${accentContrast.toFixed(1)}:1; o recomendado é 3:1 ou mais). `)}
          {!fontAvailable &&
            (en
              ? `"${family}" only shows here if it is installed on your computer.`
              : `"${family}" só aparece aqui se estiver instalada no seu computador.`)}
        </p>
      </div>
    </div>
  );
}
