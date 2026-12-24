import { expect, it } from 'vitest';
import { DEFAULT_CONFIG, ECOMMERCE_EXAMPLE_CONFIG } from '../constants/presets';
import { parseConfigFile, serializeConfig } from './configFile';
import { parseEntityFields } from './entityFields';

const withoutIds = (config: typeof DEFAULT_CONFIG) => ({
  ...config,
  entities: config.entities.map(({ id: _id, ...rest }) => rest),
});

it.each([DEFAULT_CONFIG, ECOMMERCE_EXAMPLE_CONFIG])('round-trips a config', (config) => {
  const result = parseConfigFile(serializeConfig(config));
  expect(result?.ignored).toEqual([]);
  expect(withoutIds(result!.config)).toEqual(withoutIds(config));
});

it('rejects files that are not from SpringCake', () => {
  for (const text of ['', '{', '[]', 'null', '{"name":"x"}', '{"app":"springcake"}']) {
    expect(parseConfigFile(text)).toBeNull();
  }
});

it('falls back to defaults on invalid fields and reports them', () => {
  const result = parseConfigFile(
    JSON.stringify({
      app: 'springcake',
      config: {
        ...ECOMMERCE_EXAMPLE_CONFIG,
        database: 'Oracle',
        projectName: 42,
        standardPages: ['Login / Registro', 'Nope'],
        entities: [{ name: 'A', fields: null }],
        evil: 'x',
      },
    })
  )!;
  expect(result.ignored.sort()).toEqual(['database', 'projectName', 'standardPages']);
  expect(result.config.database).toBe(DEFAULT_CONFIG.database);
  expect(result.config.standardPages).toEqual(['Login / Registro']);
  expect(result.config.entities[0]).toMatchObject({ name: 'A', fields: '' });
  expect(result.config).not.toHaveProperty('evil');
});

it('keeps commas inside enum lists when parsing fields', () => {
  expect(parseEntityFields('id: UUID, status: Status (A, B), total: BigDecimal')).toEqual([
    { name: 'id', type: 'UUID' },
    { name: 'status', type: 'Status (A, B)' },
    { name: 'total', type: 'BigDecimal' },
  ]);
});

it('accepts files from older versions without the newer fields', () => {
  const { assetRulesMode: _mode, iconLibrary: _icons, ...older } = ECOMMERCE_EXAMPLE_CONFIG;
  const result = parseConfigFile(JSON.stringify({ app: 'springcake', config: older }))!;
  expect(result.ignored).toEqual([]);
  expect(result.config.assetRulesMode).toBe('Automático');
});
