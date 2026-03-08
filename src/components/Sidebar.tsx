import { useRef, useState, useEffect } from 'react';
import type { Book, Chapter } from '../types';
import { exportChapter, exportBook, parseMarkdown, readFileAsText } from '../utils/markdown';

interface Props {
  book: Book;
  activeChapter: Chapter | null;
  wordCount: number;
  isOpen: boolean;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onSelect: (id: string) => void;
  onImport: (book: Book) => void;
}

export function Sidebar({ book, activeChapter, wordCount, isOpen, onAdd, onDelete, onRename, onSelect, onImport }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);
  const fileRef = useRef<HTMLInputElement>(null);

  function startEdit(chapter: Chapter) {
    setEditingId(chapter.id);
    setEditValue(chapter.title);
  }

  function commitEdit(id: string) {
    const trimmed = editValue.trim();
    if (trimmed) onRename(id, trimmed);
    setEditingId(null);
  }

  function handleKeyDown(e: React.KeyboardEvent, id: string) {
    if (e.key === 'Enter') commitEdit(id);
    if (e.key === 'Escape') setEditingId(null);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      const parsed = parseMarkdown(text);
      onImport(parsed);
    } catch {
      // fail silently
    }
    e.target.value = '';
  }

  return (
    <aside className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      <div className="sidebar-header">
        <span className="sidebar-title">Chapters</span>
        <button className="btn-add-inline" onClick={onAdd} title="New chapter">+</button>
      </div>

      <nav className="sidebar-chapters">
        {book.chapters.map((chapter) => (
          <div
            key={chapter.id}
            className={`chapter-item ${chapter.id === book.activeId ? 'chapter-item--active' : ''}`}
            onClick={() => {
              if (editingId !== chapter.id) onSelect(chapter.id);
            }}
          >
            {editingId === chapter.id ? (
              <input
                className="chapter-rename"
                value={editValue}
                autoFocus
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => commitEdit(chapter.id)}
                onKeyDown={(e) => handleKeyDown(e, chapter.id)}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <>
                <span
                  className="chapter-name"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    startEdit(chapter);
                  }}
                >
                  {chapter.title}
                </span>
                <button
                  className="chapter-delete"
                  title="Delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmId(chapter.id);
                  }}
                  aria-label="Delete chapter"
                >
                  ×
                </button>
              </>
            )}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="word-count">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
        <div className="file-menu-wrap" ref={menuRef}>
          <button
            className="btn-file-menu"
            onClick={() => setMenuOpen((o) => !o)}
            title="Import / Export"
          >
            ···
          </button>

          {menuOpen && (
            <div className="file-menu">
              <button
                className="file-menu-item"
                onClick={() => { fileRef.current?.click(); setMenuOpen(false); }}
              >
                <span className="file-menu-icon">↑</span>
                Import .md
              </button>
              <div className="file-menu-divider" />
              <button
                className="file-menu-item"
                disabled={!activeChapter}
                onClick={() => { activeChapter && exportChapter(activeChapter); setMenuOpen(false); }}
              >
                <span className="file-menu-icon">↓</span>
                Export this chapter
              </button>
              <button
                className="file-menu-item"
                disabled={book.chapters.length === 0}
                onClick={() => { exportBook(book); setMenuOpen(false); }}
              >
                <span className="file-menu-icon">↓</span>
                Export all chapters
              </button>
            </div>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".md,.markdown,text/markdown,text/plain"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
      </div>
      {confirmId && (() => {
        const chapter = book.chapters.find((c) => c.id === confirmId);
        return (
          <div className="confirm-overlay" onClick={() => setConfirmId(null)}>
            <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
              <p className="confirm-text">
                Delete <strong>"{chapter?.title}"</strong>?
              </p>
              <div className="confirm-actions">
                <button className="confirm-cancel" onClick={() => setConfirmId(null)}>
                  Cancel
                </button>
                <button
                  className="confirm-delete"
                  onClick={() => { onDelete(confirmId); setConfirmId(null); }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </aside>
  );
}
