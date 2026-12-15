import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown } from "@tiptap/markdown";
import { NoteToolbar } from "./NoteToolbar";

interface NoteEditorProps {
  noteId: string;
  initialBody: string;
  guidance?: ReactNode;
  onSave: (body: string) => void;
}

export function NoteEditor({ initialBody, onSave, guidance }: NoteEditorProps) {
  const pendingSave = useRef<{ timer: ReturnType<typeof setTimeout>; save: () => void } | null>(null);
  const lastSavedRef = useRef<string>(initialBody);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Escribí tu nota aquí..." }),
      Markdown,
    ],
    content: initialBody,
    contentType: "markdown",
    editorProps: {
      attributes: {
        class:
          "font-serif prose md:prose-sm dark:prose-invert max-w-none focus:outline-none min-h-[400px] px-4 sm:px-8 py-6 leading-relaxed text-foreground",
      },
    },
    onUpdate: ({ editor }) => {
      const markdown = (editor as typeof editor & { getMarkdown(): string }).getMarkdown();
      lastSavedRef.current = markdown;
      if (pendingSave.current) clearTimeout(pendingSave.current.timer);
      const save = () => onSave(markdown);
      const timer = setTimeout(() => {
        pendingSave.current = null;
        save();
      }, 500);
      pendingSave.current = { timer, save };
    },
  });

  useEffect(() => {
    if (!editor) return;
    const currentMarkdown = (editor as typeof editor & { getMarkdown(): string }).getMarkdown();
    if (initialBody !== lastSavedRef.current && initialBody !== currentMarkdown) {
      lastSavedRef.current = initialBody;
      editor.commands.setContent(initialBody);
    }
  }, [editor, initialBody]);

  useEffect(() => {
    return () => {
      if (!pendingSave.current) return;
      const { timer, save } = pendingSave.current;
      pendingSave.current = null;
      clearTimeout(timer);
      save();
    };
  }, []);

  return (
    <div className="relative flex flex-col flex-1 min-h-0">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain pb-24">
        {guidance}
        <EditorContent editor={editor} />
      </div>

      <NoteToolbar editor={editor} />
    </div>
  );
}
