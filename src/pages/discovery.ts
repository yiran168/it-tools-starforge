import type { ToolWithCategory } from '@/tools/tools.types';

// Only terms that aren't already represented by the localized title, tool
// path, redirects or metadata need to be added here.
const aliases: Record<string, string[]> = {
  '/qrcode-generator': ['二维码', '二維碼', '生成二维码', 'erweima', 'ewm', '扫码', 'qr'],
  '/wifi-qrcode-generator': ['wifi', '无线网络', '无线网二维码', 'wifi二维码', 'wifi二維碼'],
  '/date-converter': ['时间戳', '時間戳', 'shijianchuo', 'sjc', 'epoch', 'unix timestamp', '日期转时间戳', '时区'],
  '/json-prettify': ['json格式化', '格式化json', 'json美化', 'json校验', 'json viewer', 'json format', 'json'],
  '/json-diff': ['json比较', 'json对比', '比较json', 'json patch', 'json compare'],
  '/json-minify': ['压缩json', 'json压缩', 'json compact'],
  '/json-to-typescript': ['json to ts', 'json2ts', 'json转ts', 'json接口', 'json类型'],
  '/csv-to-json': ['tsv', 'tsv to json', 'tsv转json', '表格转json'],
  '/base64-string-converter': ['base64', 'b64', 'base64解码', 'base64编码', 'base64字符串', '字符串转base64'],
  '/base64-file-converter': ['图片转base64', 'base64转图片', '文件转base64', 'base64转文件', 'data uri', 'dataurl'],
  '/text-diff': ['文字对比', '文本对比', '文本差异', 'compare text', 'diff'],
  '/text-statistics': ['字数统计', '字數統計', '字数', 'zishu', '字符统计', 'word count'],
  '/regex-tester': ['正则', '正則', 'zhengze', '正则测试', '匹配', 'regexp', 'regex'],
  '/regex-memo': ['正则速查', '正则语法', 'regex syntax'],
  '/hash-text': ['哈希', '散列', '摘要', 'hash', 'sha-256', 'sha-512', '校验和', 'checksum'],
  '/otp-generator': ['双因素认证', '两步验证', '验证码', '动态密码', '2fa', 'totp', 'hotp'],
  '/token-generator': ['随机密码', '密码生成器', 'password generator', '随机令牌'],
  '/password-strength-analyser': ['密码强度', '密码检测', 'password strength analyzer'],
  '/encryption': ['aes', 'aes-gcm', '加密', '解密', '对称加密'],
  '/url-parser': ['网址解析', '链接解析', 'url分析', 'query string'],
  '/url-encoder': ['网址编码', '网址解码', 'url编码', 'url解码', 'url encode', 'url decode'],
  '/color-converter': ['颜色', '顏色', '色值', '色彩转换', 'yanse', 'rgb转hex', 'hex转rgb', 'colour'],
  '/contrast-checker': ['色差', '颜色对比度', '对比度', '无障碍', 'wcag'],
  '/uuid-generator': ['uuidv7', 'uuid7', 'uuidv4', '唯一标识符', 'guid'],
  '/base-converter': ['进制转换', '十六进制', '十进制', '二进制转换', 'hexadecimal'],
  '/ipv4-subnet-calculator': ['子网掩码', '网段', 'cidr', 'subnet mask'],
  '/mac-address-lookup': ['mac查询', '网卡厂商', 'oui'],
  '/crontab-generator': ['定时任务', '定时器', 'cron表达式', 'cron'],
  '/chmod-calculator': ['文件权限', 'linux权限', 'chmod'],
  '/string-obfuscator': ['打码', '遮罩', '隐藏信息', '脱敏'],
  '/case-converter': ['驼峰', '下划线', '大小写', 'snake case', 'camel case'],
  '/keycode-info': ['键码', '按键', '键盘测试', 'key code'],
  '/emoji-picker': ['表情', '表情包', 'emoji'],
  '/math-evaluator': ['计算器', 'jisuanqi', 'calculator'],
  '/markdown-to-html': ['md转html', 'md to html', 'md2html'],
  '/yaml-prettify': ['yml', 'yaml格式化', '格式化yaml'],
  '/xml-formatter': ['格式化xml', 'xml美化'],
  '/sql-prettify': ['格式化sql', 'sql美化'],
};

function normalize(value: string) {
  return value.normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/(?:->|=>|→|➡|转换为|转换成|轉換為|轉換成|转换|轉換|转为|转成|轉為|轉成|转|轉)/gu, ' to ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function compact(value: string) {
  return value.replace(/ /g, '');
}

function buildIndex(tool: ToolWithCategory) {
  const titles = [tool.name, tool.path, ...tool.searchTitles ?? [], ...tool.redirectFrom ?? []].map(normalize);
  const terms = [...aliases[tool.path] ?? []];
  const conversion = tool.path.match(/^\/(.+)-to-(.+?)(?:-converter)?$/);
  if (conversion) {
    const [, from, to] = conversion;
    terms.push(`${from}2${to}`, `${from} ${to}`);
  }
  const hints = terms.map(normalize);
  const primary = [...titles, ...hints];
  const metadata = [tool.category, ...tool.keywords, tool.description].map(normalize);
  const fields = [...primary, ...metadata];
  return {
    titles: titles.map(compact),
    hints: hints.map(compact),
    primary: primary.join(' '),
    fields: fields.join(' '),
    // Compact each field separately so matches never cross unrelated terms.
    compactFields: fields.map(compact),
    spellings: [...new Set([...primary, ...tool.keywords.map(normalize)].join(' ').split(' '))],
  };
}

// Tool objects are replaced when the locale changes. The cache thus expires
// naturally without retaining a previous locale or any of the user's queries.
const records = new WeakMap<ToolWithCategory, ReturnType<typeof buildIndex>>();
function recordFor(tool: ToolWithCategory) {
  let record = records.get(tool);
  if (!record) {
    record = buildIndex(tool);
    records.set(tool, record);
  }
  return record;
}

// Allow one mistyped character or one adjacent transposition, but only when
// there are no literal results. Never guess at digits, short codes or whole IDs.
function closeSpelling(query: string, word: string) {
  if (Math.abs(word.length - query.length) > 1 || !/^[a-z]+$/.test(word)) {
    return false;
  }
  let i = 0;
  while (i < query.length && query[i] === word[i]) {
    i++;
  }
  if (query.length !== word.length) {
    return query.length > word.length ? query.slice(i + 1) === word.slice(i) : query.slice(i) === word.slice(i + 1);
  }
  return query.slice(i + 1) === word.slice(i + 1)
    || (query[i] === word[i + 1] && query[i + 1] === word[i] && query.slice(i + 2) === word.slice(i + 2));
}

export function findTools(tools: ToolWithCategory[], search: string) {
  const query = normalize(search);
  if (!query) {
    return search.trim() ? [] : tools;
  }
  const phrase = compact(query);
  const words = query.split(' ');
  const matches: { tool: ToolWithCategory; score: number }[] = [];
  for (const tool of tools) {
    const record = recordFor(tool);
    let score = 0;
    if (record.titles.includes(phrase)) {
      score = 6;
    }
    else if (record.hints.includes(phrase)) {
      score = 5;
    }
    else if (record.titles.some(title => title.startsWith(phrase))) {
      score = 4;
    }
    else if (record.primary.includes(query)) {
      score = 3;
    }
    else if (words.every(word => record.primary.includes(word))) {
      score = 2;
    }
    else if (words.every(word => record.fields.includes(word)) || record.compactFields.some(field => field.includes(phrase))) {
      score = 1;
    }
    if (score) {
      matches.push({ tool, score });
    }
  }
  if (!matches.length && /^[a-z]{4,30}$/.test(query)) {
    return tools.filter(tool => recordFor(tool).spellings.some(word => closeSpelling(query, word)));
  }
  // Stable ties retain the user's current favorite order and catalog shortcuts.
  return matches.sort((a, b) => b.score - a.score).map(match => match.tool);
}
