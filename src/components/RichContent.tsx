interface RichContentProps {
  html: string;
  className?: string;
}

function toHtml(raw: string): string {
  if (!raw) return '';
  if (raw.includes('<')) return raw;
  const escaped = raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
  return escaped.replaceAll('\n', '<br />');
}

export default function RichContent({ html, className = '' }: RichContentProps) {
  return <div className={`prose max-w-none ${className}`} dangerouslySetInnerHTML={{ __html: toHtml(html) }} />;
}
