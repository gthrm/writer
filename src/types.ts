export interface Chapter {
  id: string;
  title: string;
  content: string;
}

export interface Book {
  chapters: Chapter[];
  activeId: string | null;
}
