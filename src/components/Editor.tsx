import { useEffect, useRef } from 'react';
import type { Chapter } from '../types';

interface Props {
  chapter: Chapter | null;
  onChange: (id: string, content: string) => void;
  onMenuOpen: () => void;
}

export function Editor({ chapter, onChange, onMenuOpen }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  useEffect(() => {
    autoResize();
    // Move cursor to end when switching chapters
    const el = textareaRef.current;
    if (el) {
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [chapter?.id]);

  if (!chapter) {
    return (
      <main className="editor-wrap">
        <button className="mobile-menu-btn" onClick={onMenuOpen} aria-label="Open chapters">
          ☰
        </button>
        <div className="editor-empty">Select a chapter on the left</div>
      </main>
    );
  }

  return (
    <main className="editor-wrap">
      <button className="mobile-menu-btn" onClick={onMenuOpen} aria-label="Open chapters">
        ☰
      </button>
      <div className="editor-inner">
        <textarea
          ref={textareaRef}
          className="editor-textarea"
          value={chapter.content}
          placeholder="Start writing…"
          spellCheck
          autoFocus
          onChange={(e) => {
            onChange(chapter.id, e.target.value);
            autoResize();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              e.preventDefault();
              const el = e.currentTarget;
              const start = el.selectionStart;
              const end = el.selectionEnd;
              const indent = '\u2003'; // em-space — классический отступ красной строки
              const next = el.value.slice(0, start) + indent + el.value.slice(end);
              onChange(chapter.id, next);
              requestAnimationFrame(() => {
                el.selectionStart = start + indent.length;
                el.selectionEnd = start + indent.length;
              });
            }
          }}
        />
      </div>
    </main>
  );
}

