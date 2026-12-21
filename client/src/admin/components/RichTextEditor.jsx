import { useEffect, useRef, useState } from 'react';
import { Bold, Italic, Heading2, Heading3, List, ListOrdered, Link2, AlignLeft, AlignCenter, AlignRight, Image as ImageIcon } from 'lucide-react';
import MediaPickerModal from './MediaPickerModal';

export default function RichTextEditor({ label = 'Content', value = '', onChange }) {
  const ref = useRef(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value || '')) {
      ref.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (cmd, arg = null) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    onChange(ref.current?.innerHTML || '');
  };

  const addLink = () => {
    const url = window.prompt('Enter link URL (https:// or /path):');
    if (url) exec('createLink', url);
  };

  const insertImage = (sel) => {
    if (!sel?.url) return;
    exec('insertHTML', `<img src="${sel.url}" alt="${(sel.alt || '').replace(/"/g, '&quot;')}" class="my-4 rounded-xl max-w-full" />`);
  };

  const Btn = ({ title, onClick, children }) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="rounded-md p-1.5 text-forest-800 transition hover:bg-sand"
    >
      {children}
    </button>
  );

  return (
    <div>
      <span className="label">{label}</span>
      <div className="overflow-hidden rounded-xl border border-sand-dark bg-white">
        <div className="flex flex-wrap items-center gap-1 border-b border-sand-dark/60 bg-cream-50 px-2 py-1.5">
          <Btn title="Bold" onClick={() => exec('bold')}><Bold size={16} /></Btn>
          <Btn title="Italic" onClick={() => exec('italic')}><Italic size={16} /></Btn>
          <Btn title="Heading 2" onClick={() => exec('formatBlock', '<h2>')}><Heading2 size={16} /></Btn>
          <Btn title="Heading 3" onClick={() => exec('formatBlock', '<h3>')}><Heading3 size={16} /></Btn>
          <Btn title="Bullet list" onClick={() => exec('insertUnorderedList')}><List size={16} /></Btn>
          <Btn title="Numbered list" onClick={() => exec('insertOrderedList')}><ListOrdered size={16} /></Btn>
          <Btn title="Align left" onClick={() => exec('justifyLeft')}><AlignLeft size={16} /></Btn>
          <Btn title="Align center" onClick={() => exec('justifyCenter')}><AlignCenter size={16} /></Btn>
          <Btn title="Align right" onClick={() => exec('justifyRight')}><AlignRight size={16} /></Btn>
          <Btn title="Insert link" onClick={addLink}><Link2 size={16} /></Btn>
          <Btn title="Insert image from Media Library" onClick={() => setPickerOpen(true)}><ImageIcon size={16} /></Btn>
        </div>
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          onInput={() => onChange(ref.current?.innerHTML || '')}
          className="prose-plain min-h-40 p-3.5 text-base focus:outline-none [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
        />
      </div>
      <MediaPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} folder="pages" onSelect={insertImage} />
    </div>
  );
}
