import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { uploadAdminImage } from '../../lib/api';
import { toast } from 'sonner';

interface RichTextEditorProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  minHeightClassName?: string;
}

function createInitialHtml(raw: string): string {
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

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Nhập nội dung...',
  minHeightClassName = 'min-h-[220px]',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const initialHtml = useMemo(() => createInitialHtml(value), [value]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== initialHtml) {
      el.innerHTML = initialHtml;
    }
  }, [initialHtml]);

  const run = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    onChange(editorRef.current?.innerHTML || '');
  };

  const onFileSelected = async (file?: File) => {
    if (!file) return;
    try {
      setUploading(true);
      const url = await uploadAdminImage(file);
      run('insertImage', url);
      run('insertHTML', '<p><br /></p>');
      toast.success('Đã upload ảnh');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload ảnh thất bại');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden bg-white">
      <div className="flex flex-wrap gap-2 p-2 border-b border-slate-200 bg-slate-50">
        <Button type="button" variant="outline" size="sm" onClick={() => run('bold')}>
          B
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => run('italic')}>
          I
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => run('underline')}>
          U
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => run('insertUnorderedList')}>
          List
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => run('formatBlock', 'h2')}>
          H2
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => run('formatBlock', 'p')}>
          P
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? 'Đang upload...' : 'Upload ảnh'}
        </Button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        className={`p-4 outline-none prose max-w-none ${minHeightClassName}`}
        data-placeholder={placeholder}
        onInput={() => onChange(editorRef.current?.innerHTML || '')}
        suppressContentEditableWarning
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onFileSelected(e.target.files?.[0])}
      />
    </div>
  );
}
