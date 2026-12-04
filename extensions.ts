// One shared list of editor extensions, used by the browser editor AND by the
// server-side importer, so imported files produce exactly the nodes the editor supports.
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";

export const editorExtensions = [
  StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
  Underline,
];
