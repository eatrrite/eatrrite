// Undoes escapeHtml (emails/theme.ts). "&amp;" goes last, so "&amp;lt;" ends as "&lt;" and not "<".
function unescapeHtml(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&middot;|&copy;/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

// A readable plain-text copy of an email, for mail apps that do not show HTML.
export function plainText(html: string): string {
  const words = html
    .replace(/<head>[\s\S]*?<\/head>/i, "")
    .replace(/<div style="display:none[\s\S]*?<\/div>/i, "")
    .replace(/<br\s*\/?>|<\/(p|tr|h1)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return unescapeHtml(words)
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
