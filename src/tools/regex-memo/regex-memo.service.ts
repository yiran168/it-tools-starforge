export interface ReferenceRow {
  section: string
  patterns: string[]
  description: string
}

// Reuse the Markdown reference so the search index and full guide stay in sync.
export function indexReference(markdown: string) {
  let section = '';
  const rows: ReferenceRow[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('###')) {
      section = line.replace(/^#+\s*/, '');
    }
    if (!line.startsWith('`') || !line.includes(' | ')) {
      continue;
    }

    const [examples, description] = line.split(' | ');
    const patterns = Array.from(examples.matchAll(/`([^`]+)`/g), ([, pattern]) => {
      // A pipe inside a Markdown table cell requires an extra level of escaping.
      return pattern.replace(/\\\|/g, '|');
    });
    rows.push({ section, patterns, description: description.replace(/[`*]/g, '') });
  }
  return rows;
}

export function filterReference(rows: ReferenceRow[], query: string) {
  const terms = query.trim().split(/\s+/);
  return rows.filter(({ section, patterns, description }) => {
    const prose = `${section} ${description}`.toLowerCase();
    return terms.every(term => patterns.some(pattern => pattern.includes(term))
      || (!term.startsWith('\\') && prose.includes(term.toLowerCase())));
  });
}
