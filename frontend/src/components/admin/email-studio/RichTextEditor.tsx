'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import {
  AlignCenter, AlignLeft, AlignRight, Bold, ImageIcon, Italic, Link2, List, ListOrdered, Redo2, RemoveFormatting,
  Underline, Undo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PersonalizationPicker } from './PersonalizationPicker';

/**
 * Small contentEditable editor. `dir="auto"` lets Arabic, Urdu and Pashto run
 * right-to-left. The server sanitizes everything on save.
 */
export function RichTextEditor({
  value,
  onChange,
  label,
  toolbar = true,
  className,
}: {
  value: string;
  onChange: (html: string) => void;
  label: string;
  toolbar?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const emitted = useRef<string | null>(null);
  const range = useRef<Range | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && value !== emitted.current && value !== el.innerHTML) {
      el.innerHTML = value;
      emitted.current = value;
    }
  }, [value]);

  const emit = () => {
    const html = ref.current?.innerHTML ?? '';
    emitted.current = html;
    onChange(html);
  };

  const remember = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && ref.current?.contains(selection.anchorNode)) range.current = selection.getRangeAt(0).cloneRange();
  };

  const run = (command: string, arg?: string) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (range.current && selection) {
      selection.removeAllRanges();
      selection.addRange(range.current);
    }
    document.execCommand('styleWithCSS', false, 'true');
    document.execCommand(command, false, arg);
    remember();
    emit();
  };

  const ask = (message: string) => {
    const url = window.prompt(message, 'https://')?.trim();
    return url && /^(https?:\/\/|mailto:|\{\{)/i.test(url) ? url : null;
  };

  const tool = (title: string, icon: ReactNode, action: () => void) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      className="rounded-md p-1.5 text-ink-2 hover:bg-surface-3 [&_svg]:h-3.5 [&_svg]:w-3.5"
      onMouseDown={(e) => e.preventDefault()}
      onClick={action}
    >
      {icon}
    </button>
  );

  return (
    <div className={cn('rounded-lg', className)}>
      {toolbar ? (
        <div className="mb-1 flex flex-wrap items-center gap-0.5 rounded-lg border border-line bg-surface p-1 text-ink" role="toolbar" aria-label={`Formatting for ${label}`}>
          {tool('Bold', <Bold />, () => run('bold'))}
          {tool('Italic', <Italic />, () => run('italic'))}
          {tool('Underline', <Underline />, () => run('underline'))}
          <select
            aria-label="Text style"
            className="h-7 rounded-md border border-line bg-surface px-1 text-xs"
            value=""
            onChange={(e) => e.target.value && run('formatBlock', e.target.value)}
          >
            <option value="">Style</option>
            <option value="p">Paragraph</option>
            <option value="h2">Heading</option>
            <option value="h3">Subheading</option>
          </select>
          {tool('Bulleted list', <List />, () => run('insertUnorderedList'))}
          {tool('Numbered list', <ListOrdered />, () => run('insertOrderedList'))}
          {tool('Align left', <AlignLeft />, () => run('justifyLeft'))}
          {tool('Align center', <AlignCenter />, () => run('justifyCenter'))}
          {tool('Align right', <AlignRight />, () => run('justifyRight'))}
          {tool('Add link', <Link2 />, () => {
            const url = ask('Link address');
            if (url) run('createLink', url);
          })}
          {tool('Insert image', <ImageIcon />, () => {
            const url = ask('Image address (https)');
            if (url) run('insertImage', url);
          })}
          <input
            type="color"
            aria-label="Text color"
            title="Text color"
            className="h-7 w-7 cursor-pointer rounded border border-line bg-surface p-0.5"
            onChange={(e) => run('foreColor', e.target.value)}
          />
          {tool('Clear formatting', <RemoveFormatting />, () => run('removeFormat'))}
          {tool('Undo', <Undo2 />, () => run('undo'))}
          {tool('Redo', <Redo2 />, () => run('redo'))}
          <PersonalizationPicker onPick={(token) => run('insertText', token)} />
        </div>
      ) : null}
      <div
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable
        suppressContentEditableWarning
        dir="auto"
        className="min-h-[1.6em] rounded outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ad-green))] [&_a]:underline [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_img]:max-w-full [&_ol]:list-decimal [&_ol]:ps-6 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:ps-6"
        onInput={emit}
        onKeyUp={remember}
        onMouseUp={remember}
        onBlur={remember}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) e.preventDefault();
        }}
        onPaste={(e) => {
          // Plain text only: pasted markup from other apps breaks email clients.
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
      />
    </div>
  );
}
