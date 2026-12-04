"use client";

import { EditorContent, useEditor, type Editor as TiptapEditor, type JSONContent } from "@tiptap/react";
import { editorExtensions } from "@/lib/extensions";

type Props = {
  initialContent: JSONContent;
  editable: boolean;
  onChange: (content: JSONContent) => void;
};

export default function Editor({ initialContent, editable, onChange }: Props) {
  const editor = useEditor({
    extensions: editorExtensions,
    content: initialContent,
    editable,
    immediatelyRender: false, // avoids a hydration mismatch in Next.js
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  if (!editor) return <div className="editor-loading muted">Loading editor…</div>;

  return (
    <div className="editor">
      {editable && <Toolbar editor={editor} />}
      <EditorContent editor={editor} className="editor-content" />
    </div>
  );
}

function Toolbar({ editor }: { editor: TiptapEditor }) {
  const btn = (label: string, title: string, active: boolean, run: () => void, style?: React.CSSProperties) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={active ? "tool active" : "tool"}
      onMouseDown={(e) => e.preventDefault()} // keep the text selection
      onClick={run}
      style={style}
    >
      {label}
    </button>
  );
  const chain = () => editor.chain().focus();

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {btn("↶", "Undo (Ctrl+Z)", false, () => chain().undo().run())}
      {btn("↷", "Redo (Ctrl+Shift+Z)", false, () => chain().redo().run())}
      <span className="sep" />
      {btn("Normal", "Normal text", editor.isActive("paragraph"), () => chain().setParagraph().run())}
      {btn("H1", "Heading 1", editor.isActive("heading", { level: 1 }), () => chain().toggleHeading({ level: 1 }).run())}
      {btn("H2", "Heading 2", editor.isActive("heading", { level: 2 }), () => chain().toggleHeading({ level: 2 }).run())}
      {btn("H3", "Heading 3", editor.isActive("heading", { level: 3 }), () => chain().toggleHeading({ level: 3 }).run())}
      <span className="sep" />
      {btn("B", "Bold (Ctrl+B)", editor.isActive("bold"), () => chain().toggleBold().run(), { fontWeight: 700 })}
      {btn("I", "Italic (Ctrl+I)", editor.isActive("italic"), () => chain().toggleItalic().run(), { fontStyle: "italic" })}
      {btn("U", "Underline (Ctrl+U)", editor.isActive("underline"), () => chain().toggleUnderline().run(), { textDecoration: "underline" })}
      <span className="sep" />
      {btn("• List", "Bulleted list", editor.isActive("bulletList"), () => chain().toggleBulletList().run())}
      {btn("1. List", "Numbered list", editor.isActive("orderedList"), () => chain().toggleOrderedList().run())}
    </div>
  );
}
