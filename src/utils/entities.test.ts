import { expect, it } from 'vitest';
import { mergeEntities } from './entities';

const entity = (id: string, name: string, fields = '') => ({
  id,
  name,
  fields,
  relationships: '',
});

it('keeps user entities, drops blanks and skips duplicate suggestions', () => {
  const merged = mergeEntities(
    [entity('1', 'Pedido', 'id: UUID'), entity('2', '')],
    [entity('3', 'pedido'), entity('4', 'Cliente')]
  );
  expect(merged.map((e) => e.id)).toEqual(['1', '4']);
});
