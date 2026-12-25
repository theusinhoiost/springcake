import { expect, it } from 'vitest';
import { DEFAULT_CONFIG, ECOMMERCE_EXAMPLE_CONFIG } from '../constants/presets';
import type { SpringCakeConfig } from '../types/springcake';
import { reviewConfig } from './reviewConfig';

const ids = (overrides: Partial<SpringCakeConfig>) =>
  reviewConfig({ ...ECOMMERCE_EXAMPLE_CONFIG, ...overrides }, 'pt').map((i) => i.id);

const entity = (id: string, name: string, fields: string, relationships = '') => ({
  id, name, fields, relationships,
});

it('lists the gaps of an empty project, without conflicts', () => {
  const issues = reviewConfig(DEFAULT_CONFIG, 'pt');
  expect(issues.map((i) => i.id)).toEqual(['name', 'description', 'entities', 'rules']);
  expect(issues.every((i) => i.severity === 'missing')).toBe(true);
});

it('finds nothing wrong with the bundled example', () => {
  expect(ids({})).toEqual([]);
});

it('flags relationships with undefined entities', () => {
  expect(
    ids({ entities: [entity('a', 'Cliente', 'id: UUID', '1:N com Endereco')] })
  ).toEqual(['relation-a-Endereco']);
});

it('detects version conflicts', () => {
  expect(ids({ javaVersion: '11' })).toEqual(expect.arrayContaining(['java-boot', 'records']));
  expect(ids({ springBootVersion: 'abc' })).toContain('boot-invalid');
});

it('accepts plural and English relationships', () => {
  expect(
    ids({
      entities: [
        entity('a', 'Order', 'id: UUID', '1:N with Items'),
        entity('b', 'Item', 'id: UUID', 'N:1 with Order'),
      ],
    })
  ).toEqual([]);
});

it('detects duplicate and field-less entities', () => {
  expect(
    ids({ entities: [entity('a', 'Pedido', 'id: UUID'), entity('b', 'pedido', '')] })
  ).toEqual(['duplicate-b', 'fields-b']);
});

it('checks scope, auth and colors only when relevant', () => {
  expect(ids({ authType: 'Nenhuma' })).toContain('login-auth');
  expect(ids({ primaryColor: '#FAF9F6' })).toContain('contrast');
  expect(ids({ primaryColor: '#FAF' })).toContain('hex');
  const apiOnly = { frontendFramework: 'Nenhum (Apenas API)', primaryColor: '#FAF' } as const;
  expect(ids(apiOnly)).not.toContain('hex');
  expect(
    ids({
      ...apiOnly,
      deliveryScope:
        'Apenas Frontend & Design System (Tokens Tailwind, Layout, Componentes, SVGs)',
    })
  ).toContain('api-only-frontend');
});
