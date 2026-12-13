import { type FormatOptionsWithLanguage, format } from 'sql-formatter';

export function formatQuery(input: string, options: FormatOptionsWithLanguage = {}) {
  if (!input.trim()) {
    return { output: '', error: false, location: null };
  }
  try {
    return { output: format(input, options), error: false, location: null };
  }
  catch (error) {
    // Formatter errors can include parts of the query. Show only its position.
    const match = error instanceof Error ? /\bline (\d+) column (\d+)/i.exec(error.message) : null;
    return {
      output: '',
      error: true,
      location: match ? { line: Number(match[1]), column: Number(match[2]) } : null,
    };
  }
}
