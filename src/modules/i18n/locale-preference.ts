/** Resolve the persisted selection before matching the browser's BCP 47 languages. */
export function preferredLocale(available: string[], saved: unknown, languages: readonly string[]): string {
  if (typeof saved === 'string' && available.includes(saved)) {
    return saved;
  }

  for (const tag of languages) {
    const language = tag.toLowerCase().split(/[-_]/)[0];
    if (available.includes(language)) {
      return language;
    }
  }
  return 'en';
}
