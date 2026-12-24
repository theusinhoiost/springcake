import type { DomainEntity } from '../types/springcake';

/** Appends suggestions without discarding anything the user already typed. */
export function mergeEntities(
  current: DomainEntity[],
  suggested: DomainEntity[]
): DomainEntity[] {
  const kept = current.filter(
    (e) => e.name.trim() || e.fields.trim() || e.relationships.trim()
  );
  const names = new Set(kept.map((e) => e.name.trim().toLowerCase()));
  const added = suggested.filter((e) => {
    const key = e.name.trim().toLowerCase();
    if (names.has(key)) return false;
    names.add(key);
    return true;
  });
  return [...kept, ...added];
}
