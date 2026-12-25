export interface EntityField {
  name: string;
  type: string;
}

/** Parses "id: UUID, status: Status (A, B)" keeping commas inside brackets. */
export function parseEntityFields(fields: string): EntityField[] {
  return fields
    .split(/,(?![^(<[]*[)>\]])/)
    .map((part) => {
      const [name, ...type] = part.split(':');
      return { name: name.trim(), type: type.join(':').trim() };
    })
    .filter((f) => f.name.length > 0);
}
