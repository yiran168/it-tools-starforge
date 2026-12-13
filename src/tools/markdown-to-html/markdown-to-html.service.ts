import markdownit from 'markdown-it';

export function createRenderer(breaks = false, linkify = false) {
  const md = markdownit({ breaks, linkify });
  const preview = markdownit({ breaks, linkify });
  // Keep images and links inert in live previews, without changing exported HTML.
  preview.renderer.rules.image = (tokens, index) => `[${preview.utils.escapeHtml(tokens[index].content)}]`;
  preview.renderer.rules.link_open = () => '<span class="link">';
  preview.renderer.rules.link_close = () => '</span>';
  return {
    html: (source: string) => md.render(source),
    preview: (source: string) => `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<style>body{font:16px/1.6 system-ui;overflow-wrap:anywhere;padding:0 1rem}pre{white-space:pre-wrap}blockquote{border-left:3px solid #aba4e4;padding-left:1rem;margin-left:0}.link{color:#5942aa;text-decoration:underline}td,th{border:1px solid #ccc;padding:.25rem}table{border-collapse:collapse}</style>${preview.render(source)}`,
  };
}
