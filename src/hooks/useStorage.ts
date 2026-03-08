import { useState, useEffect, useCallback } from 'react';
import type { Book, Chapter } from '../types';

const STORAGE_KEY = 'writer_app_data';

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function createDefaultBook(): Book {
  const firstChapter: Chapter = {
    id: generateId(),
    title: 'Chapter 1',
    content: '',
  };
  return {
    chapters: [firstChapter],
    activeId: firstChapter.id,
  };
}

function loadBook(): Book {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Book;
      if (parsed.chapters && Array.isArray(parsed.chapters)) {
        return parsed;
      }
    }
  } catch {
    // corrupted storage — start fresh
  }
  return createDefaultBook();
}

function saveBook(book: Book): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(book));
  } catch {
    // storage full or unavailable — fail silently
  }
}

export function useStorage() {
  const [book, setBook] = useState<Book>(loadBook);

  useEffect(() => {
    saveBook(book);
  }, [book]);

  const addChapter = useCallback(() => {
    const newChapter: Chapter = {
      id: generateId(),
      title: 'New chapter',
      content: '',
    };
    setBook((prev) => ({
      chapters: [...prev.chapters, newChapter],
      activeId: newChapter.id,
    }));
  }, []);

  const deleteChapter = useCallback((id: string) => {
    setBook((prev) => {
      const filtered = prev.chapters.filter((c) => c.id !== id);
      if (filtered.length === 0) {
        const fresh: Chapter = { id: generateId(), title: 'Chapter 1', content: '' };
        return { chapters: [fresh], activeId: fresh.id };
      }
      const newActive =
        prev.activeId === id
          ? (filtered[filtered.length - 1]?.id ?? null)
          : prev.activeId;
      return { chapters: filtered, activeId: newActive };
    });
  }, []);

  const renameChapter = useCallback((id: string, title: string) => {
    setBook((prev) => ({
      ...prev,
      chapters: prev.chapters.map((c) => (c.id === id ? { ...c, title } : c)),
    }));
  }, []);

  const updateContent = useCallback((id: string, content: string) => {
    setBook((prev) => ({
      ...prev,
      chapters: prev.chapters.map((c) => (c.id === id ? { ...c, content } : c)),
    }));
  }, []);

  const setActiveId = useCallback((id: string) => {
    setBook((prev) => ({ ...prev, activeId: id }));
  }, []);

  const replaceBook = useCallback((newBook: Book) => {
    setBook(newBook);
  }, []);

  const activeChapter = book.chapters.find((c) => c.id === book.activeId) ?? null;

  return {
    book,
    activeChapter,
    addChapter,
    deleteChapter,
    renameChapter,
    updateContent,
    setActiveId,
    replaceBook,
  };
}
