import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { Editor } from "./components/Editor";
import { useStorage } from "./hooks/useStorage";
import "./App.styles.css";

function countWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

function App() {
  const {
    book,
    activeChapter,
    addChapter,
    deleteChapter,
    renameChapter,
    updateContent,
    setActiveId,
    replaceBook,
  } = useStorage();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const wordCount = countWords(activeChapter?.content ?? "");

  function handleSelectChapter(id: string) {
    setActiveId(id);
    setSidebarOpen(false);
  }

  return (
    <div className="app">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        book={book}
        activeChapter={activeChapter}
        wordCount={wordCount}
        onAdd={addChapter}
        onDelete={deleteChapter}
        onRename={renameChapter}
        onSelect={handleSelectChapter}
        onImport={replaceBook}
        isOpen={sidebarOpen}
      />

      <Editor
        chapter={activeChapter}
        onChange={updateContent}
        onMenuOpen={() => setSidebarOpen(true)}
      />
    </div>
  );
}

export default App;
