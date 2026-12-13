import { normalizeEmail } from 'email-normalizer';

export function normalizeList(raw: string, unique = false, parsedOnly = false, zh = false) {
  const seen = new Set<string>();
  const lines: string[] = [];
  const errors: number[] = [];
  let duplicates = 0;
  if (raw) {
    raw.split(/\r\n?|\n/).forEach((email, index) => {
      try {
        const normalized = normalizeEmail({ email });
        if (seen.has(normalized)) {
          duplicates++;
          if (unique) {
            return;
          }
        }
        seen.add(normalized);
        lines.push(normalized);
      }
      catch {
        errors.push(index + 1);
        if (!parsedOnly) {
          lines.push(zh ? `无法解析邮箱：${email}` : `Unable to parse email: ${email}`);
        }
      }
    });
  }
  return { output: lines.join('\n'), distinct: seen.size, errors, duplicates };
}
