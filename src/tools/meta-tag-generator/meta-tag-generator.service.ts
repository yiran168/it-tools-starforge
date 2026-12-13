import { image, ogSchemas, twitter, website } from './og-schemas';

type Fields = Record<string, string | string[] | undefined>;

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function isWebUrl(value: string) {
  try {
    const url = new URL(value);
    return /^https?:\/\//i.test(value) && !/[\s\\]/.test(value) && !url.username && !url.password;
  }
  catch {
    return false;
  }
}

export function metadataPreview(fields: Fields, zh = false) {
  function read(key: string) {
    const value = fields[key];
    return typeof value === 'string' ? value.trim() : '';
  }

  const title = read('title');
  const description = read('description');
  const url = read('url');
  const imageUrl = read('image');
  const issues: string[] = [];
  const tags: string[] = [];
  if (title) {
    tags.push(`<title>${escapeHtml(title)}</title>`);
  }
  if (description) {
    tags.push(`<meta name="description" content="${escapeHtml(description)}">`);
  }
  if (url && !isWebUrl(url)) {
    issues.push(zh ? '页面地址须为完整的 HTTP(S) 地址。' : 'Enter a full HTTP(S) page URL.');
  }
  if (imageUrl && !isWebUrl(imageUrl)) {
    issues.push(zh ? '图片地址须为完整的 HTTP(S) 地址。' : 'Enter a full HTTP(S) image URL.');
  }
  if (!imageUrl && ['image:alt', 'image:width', 'image:height'].some(key => read(key))) {
    issues.push(zh ? '填写图片属性时还需提供图片地址。' : 'Image details require an image URL.');
  }
  if (['image:width', 'image:height'].some(key => read(key) && !/^[1-9]\d*$/.test(read(key)))) {
    issues.push(zh ? '图片宽高应为正整数像素值。' : 'Image dimensions must be positive whole numbers.');
  }

  // Use the active schema only; repeated properties require separate tags.
  const sections = [website, image, twitter, ogSchemas[read('type')]];
  for (const section of sections) {
    for (const { key } of section?.elements ?? []) {
      const values = fields[key];
      for (const raw of Array.isArray(values) ? values : [values]) {
        const value = raw?.trim();
        if (!value) {
          continue;
        }
        const property = /^(article|profile|music|video|book|twitter):/.test(key) ? key : `og:${key}`;
        const attr = key.startsWith('twitter:') ? 'name' : 'property';
        tags.push(`<meta ${attr}="${property}" content="${escapeHtml(value)}">`);
        if (['title', 'description', 'image', 'image:alt'].includes(key)) {
          tags.push(`<meta name="twitter:${key}" content="${escapeHtml(value)}">`);
        }
      }
    }
  }
  return {
    title,
    description,
    url: isWebUrl(url) ? url : '',
    issues,
    html: issues.length ? '' : tags.join('\n'),
  };
}
