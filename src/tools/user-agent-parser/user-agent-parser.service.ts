import { UAParser } from 'ua-parser-js';

export function parseAgent(input: string) {
  const line = input.trim();
  if (/[\r\n]/.test(line)) {
    return undefined;
  }
  // A blank value makes UAParser fall back to the current browser.
  const agent = line.replace(/^user-agent\s*:\s*/i, '');
  return agent ? UAParser(agent) : undefined;
}
