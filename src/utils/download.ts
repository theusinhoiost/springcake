/** File-name-safe version of the project name. */
export function projectSlug(projectName: string): string {
  return (
    projectName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'springcake'
  );
}

export function downloadText(fileName: string, content: string, mime: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: `${mime};charset=utf-8` })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
