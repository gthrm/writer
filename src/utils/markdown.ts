import type { Book, Chapter } from '../types';

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function downloadFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u0400-\u04FF-]/g, '')
    .slice(0, 60);
}

export function exportChapter(chapter: Chapter): void {
  const content = `# ${chapter.title}\n\n${chapter.content}`;
  const filename = `${slugify(chapter.title) || 'chapter'}.md`;
  downloadFile(content, filename);
}

export function exportBook(book: Book): void {
  const parts = book.chapters.map((c) => `## ${c.title}\n\n${c.content}`);
  const content = parts.join('\n\n---\n\n');
  downloadFile(content, 'book.md');
}

export function parseMarkdown(text: string): Book {
  const lines = text.split('\n');
  const chapters: Chapter[] = [];
  let current: Chapter | null = null;

  for (const line of lines) {
    const h2Match = line.match(/^##\s+(.+)/);
    const h1Match = line.match(/^#\s+(.+)/);

    if (h2Match) {
      if (current) chapters.push({ ...current, content: current.content.trimEnd() });
      current = { id: generateId(), title: h2Match[1].trim(), content: '' };
    } else if (h1Match && chapters.length === 0 && !current) {
      current = { id: generateId(), title: h1Match[1].trim(), content: '' };
    } else if (current) {
      if (line === '---' && chapters.length > 0) {
        // skip horizontal rules between chapters
      } else {
        current.content += line + '\n';
      }
    }
  }

  if (current) {
    chapters.push({ ...current, content: current.content.trimEnd() });
  }

  if (chapters.length === 0) {
    const single: Chapter = { id: generateId(), title: 'Import', content: text.trimEnd() };
    chapters.push(single);
  }

  const firstId = chapters[0].id;
  return { chapters, activeId: firstId };
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string ?? '');
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file, 'utf-8');
  });
}
