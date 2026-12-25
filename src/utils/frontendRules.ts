import type { AppLanguage } from '../store/useSpringCakeStore';
import type { FrontendFramework, StylingOption } from '../types/springcake';

/** Name of the styling option as it exists in the chosen framework. */
export function stylingLabel(
  framework: FrontendFramework,
  styling: StylingOption,
  language: AppLanguage
): string {
  if (framework !== 'Angular') return styling;
  if (styling === 'Tailwind CSS + shadcn/ui') return 'Tailwind CSS + spartan/ui';
  return language === 'en' ? 'Component styles' : 'Estilos por componente';
}

export function stylingRule(
  framework: FrontendFramework,
  styling: StylingOption,
  language: AppLanguage
): string {
  const en = language === 'en';
  const angular = framework === 'Angular';
  if (styling === 'Tailwind CSS + shadcn/ui') {
    if (angular) {
      return en
        ? 'Tailwind CSS + accessible shadcn-style components for Angular (spartan/ui or Angular CDK, semantic CSS variables).'
        : 'Tailwind CSS + componentes acessíveis no padrão shadcn para Angular (spartan/ui ou Angular CDK, variáveis CSS semânticas).';
    }
    return en
      ? 'Tailwind CSS + accessible shadcn/ui-style components (Radix primitives, `cn()` utility, semantic CSS variables).'
      : 'Tailwind CSS + componentes acessíveis no padrão shadcn/ui (Radix primitives, utilitário `cn()`, variáveis CSS semânticas).';
  }
  if (angular) {
    return en
      ? 'Component-scoped styles (`styleUrl` with Angular\'s default encapsulation, no `::ng-deep`) and Design Tokens declared in `:root` in `src/styles.css`.'
      : 'Estilos por componente (`styleUrl` com o encapsulamento padrão do Angular, sem `::ng-deep`) e Design Tokens declarados em `:root` no `src/styles.css`.';
  }
  return en
    ? 'CSS Modules (`*.module.css`) with Design Tokens declared in `:root` via CSS Custom Properties.'
    : 'CSS Modules (`*.module.css`) com Design Tokens declarados em `:root` via CSS Custom Properties.';
}

const RULES: Record<
  Exclude<FrontendFramework, 'Nenhum (Apenas API)'>,
  Record<AppLanguage, string[]>
> = {
  Angular: {
    pt: [
      '- **Componentes Angular:** standalone (sem `NgModule`), `input()`/`output()`, `inject()` e controle de fluxo nativo `@if`/`@for` com `track` (proibido `*ngIf`/`*ngFor`).',
      '- **Estado & Dados:** `signal()`/`computed()` para estado; `HttpClient` em services tipados por recurso, com RxJS só onde houver fluxo assíncrono e sem `subscribe` sem cancelamento.',
      '- **Rotas & Formulários:** rotas com `loadComponent` (lazy), guards e interceptors funcionais, e Reactive Forms tipados exibindo os erros de validação da API.',
      '- **Desenvolvimento Local:** projeto criado com Angular CLI e `proxy.conf.json` encaminhando `/api` para `http://localhost:8080`.',
    ],
    en: [
      '- **Angular Components:** standalone (no `NgModule`), `input()`/`output()`, `inject()`, and native control flow `@if`/`@for` with `track` (`*ngIf`/`*ngFor` forbidden).',
      '- **State & Data:** `signal()`/`computed()` for state; `HttpClient` in typed per-resource services, with RxJS only for asynchronous streams and no `subscribe` without cleanup.',
      '- **Routing & Forms:** lazy routes with `loadComponent`, functional guards and interceptors, and typed Reactive Forms that show API validation errors.',
      '- **Local Development:** project created with Angular CLI and a `proxy.conf.json` forwarding `/api` to `http://localhost:8080`.',
    ],
  },
  'React + Vite': {
    pt: [
      '- **Componentes React:** funções com hooks, organizadas por feature; sem `useEffect` para buscar dados ou derivar estado.',
      '- **Estado & Dados:** TanStack Query para dados da API (cache, loading, erro e invalidação após escrita) sobre um cliente HTTP tipado; estado local para o restante.',
      '- **Rotas & Formulários:** React Router com rotas lazy e protegidas; React Hook Form + Zod exibindo os erros de validação da API.',
      '- **Desenvolvimento Local:** `server.proxy` no `vite.config.ts` encaminhando `/api` para `http://localhost:8080`.',
    ],
    en: [
      '- **React Components:** function components with hooks, organized by feature; no `useEffect` for fetching data or deriving state.',
      '- **State & Data:** TanStack Query for API data (cache, loading, error, and invalidation after writes) over a typed HTTP client; local state for the rest.',
      '- **Routing & Forms:** React Router with lazy and protected routes; React Hook Form + Zod showing API validation errors.',
      '- **Local Development:** `server.proxy` in `vite.config.ts` forwarding `/api` to `http://localhost:8080`.',
    ],
  },
  'Next.js (App Router)': {
    pt: [
      "- **Componentes Next.js:** Server Components por padrão; `'use client'` só nos componentes que precisam de interação.",
      '- **Dados:** leitura no servidor com um cliente HTTP tipado; após cada escrita, revalide os dados afetados. Regras de negócio ficam no Spring Boot, não em Route Handlers.',
      '- **Rotas & Formulários:** `layout.tsx`, `loading.tsx`, `error.tsx` e `not-found.tsx` por segmento; React Hook Form + Zod exibindo os erros de validação da API.',
      '- **Desenvolvimento Local:** `rewrites` no `next.config.ts` encaminhando `/api` para `http://localhost:8080`.',
    ],
    en: [
      "- **Next.js Components:** Server Components by default; `'use client'` only in components that need interaction.",
      '- **Data:** read on the server with a typed HTTP client; after each write, revalidate the affected data. Business rules stay in Spring Boot, not in Route Handlers.',
      '- **Routing & Forms:** `layout.tsx`, `loading.tsx`, `error.tsx`, and `not-found.tsx` per segment; React Hook Form + Zod showing API validation errors.',
      '- **Local Development:** `rewrites` in `next.config.ts` forwarding `/api` to `http://localhost:8080`.',
    ],
  },
};

export function frontendRuleLines(
  framework: FrontendFramework,
  language: AppLanguage
): string[] {
  return framework === 'Nenhum (Apenas API)' ? [] : RULES[framework][language];
}
