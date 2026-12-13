import { type Message, MessageType, composerize } from 'composerize-ts';
import { parse } from 'yaml';

const issues = {
  prefix: ['Begin with docker run or docker create.', '请以 docker run 或 docker create 开头。'],
  single: ['Use a single command. End continued lines with a backslash.', '一次只转换一条命令。跨行时请在行尾加反斜杠。'],
  quote: ['Check the quotes. For variables, quote the entire KEY=value pair.', '请检查引号。环境变量请将 KEY=value 整体放入引号。'],
  missing: ['No image found. Check the image name and option values.', '未找到镜像，请检查镜像名和选项的值。'],
  failed: ['Could not convert the text. Check the options and image name.', '无法转换，请检查选项和镜像名。'],
};

function failure(key: keyof typeof issues, zh: boolean) {
  return { yaml: '', image: '', messages: [] as Message[], issue: issues[key][zh ? 1 : 0] };
}

// Only parse text. Flag shell syntax that the converter would silently misread.
export function convertRun(raw: string, zh = false) {
  const input = raw.trim().replace(/\\\r?\n/g, ' ').replace(/^\$[ \t]+/, '');
  if (!input) {
    return { yaml: '', image: '', messages: [] as Message[], issue: '' };
  }
  if (/[\r\n]/.test(input) || input.endsWith('\\')) {
    return failure('single', zh);
  }
  if (!/^docker[ \t]+(?:run|create)(?:\s|$)/.test(input)) {
    return failure('prefix', zh);
  }
  let quote = '';
  for (let index = 0; index < input.length; index++) {
    const char = input[index];
    if (char === '"' || char === '\'') {
      if (quote === char) {
        quote = '';
      }
      else if (quote || (index && !/\s/.test(input[index - 1]) && !input.slice(0, index).match(/--[\w-]+=$/))) {
        return failure('quote', zh);
      }
      else {
        quote = char;
      }
    }
    else if (!quote && /[;&|<>]/.test(char)) {
      return failure('single', zh);
    }
  }
  if (quote) {
    return failure('quote', zh);
  }
  try {
    const { yaml, messages } = composerize(input.replace(/^docker[ \t]+/, 'docker '));
    if (messages.some(message => message.type === MessageType.errorDuringConversion)) {
      return { yaml: '', image: '', messages, issue: '' };
    }
    const document = parse(yaml) as { services?: Record<string, { image?: string }> };
    const image = Object.values(document.services ?? {})[0]?.image;
    if (!image || typeof image !== 'string') {
      return failure('missing', zh);
    }
    return { yaml, image, messages, issue: '' };
  }
  catch {
    return failure('failed', zh);
  }
}
