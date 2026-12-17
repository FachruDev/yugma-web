"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExt from "@tiptap/extension-image";
import { useRef, useState } from "react";
import { uploadImage } from "@/components/admin/image-field";
import { cn } from "@/lib/utils";

export default function RichTextEditor({ name, defaultValue, placeholder = "Tulis konten di sini…" }: { name: string; defaultValue?: string; placeholder?: string }) {
  const [html, setHtml] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      ImageExt,
    ],
    content: defaultValue || "",
    editorProps: {
      attributes: { class: "prose-yugma tiptap px-5 py-4", "data-placeholder": placeholder, "aria-label": "Editor konten" },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            h2: editor.isActive("heading", { level: 2 }),
            h3: editor.isActive("heading", { level: 3 }),
            bullet: editor.isActive("bulletList"),
            ordered: editor.isActive("orderedList"),
            quote: editor.isActive("blockquote"),
            link: editor.isActive("link"),
          }
        : null,
  });

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Alamat tautan (kosongkan untuk menghapus):", prev ?? "https://");
    if (url === null) return;
    if (!url) editor.chain().focus().unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  async function insertImage(file?: File) {
    if (!file || !editor) return;
    setUploading(true);
    try {
      const r = await uploadImage(file);
      editor.chain().focus().setImage({ src: r.url }).run();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Upload gagal");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const btn = (active?: boolean) =>
    cn("rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition-colors", active ? "bg-brand-700 text-white" : "text-ink/70 hover:bg-ink/[0.06]");

  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-ink/10 focus-within:ring-2 focus-within:ring-brand-500">
      <input type="hidden" name={name} value={html} />
      <div className="flex flex-wrap gap-1 border-b border-ink/10 bg-paper/60 p-1.5" role="toolbar" aria-label="Format teks">
        <button type="button" className={btn(state?.h2)} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
          Judul
        </button>
        <button type="button" className={btn(state?.h3)} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>
          Subjudul
        </button>
        <span aria-hidden className="mx-1 w-px bg-ink/10" />
        <button type="button" className={cn(btn(state?.bold), "font-extrabold")} onClick={() => editor?.chain().focus().toggleBold().run()} aria-label="Tebal">
          B
        </button>
        <button type="button" className={cn(btn(state?.italic), "italic")} onClick={() => editor?.chain().focus().toggleItalic().run()} aria-label="Miring">
          I
        </button>
        <button type="button" className={cn(btn(state?.underline), "underline")} onClick={() => editor?.chain().focus().toggleUnderline().run()} aria-label="Garis bawah">
          U
        </button>
        <span aria-hidden className="mx-1 w-px bg-ink/10" />
        <button type="button" className={btn(state?.bullet)} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
          • Daftar
        </button>
        <button type="button" className={btn(state?.ordered)} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
          1. Daftar
        </button>
        <button type="button" className={btn(state?.quote)} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>
          Kutipan
        </button>
        <span aria-hidden className="mx-1 w-px bg-ink/10" />
        <button type="button" className={btn(state?.link)} onClick={setLink}>
          Tautan
        </button>
        <button type="button" className={btn()} onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? "Mengunggah…" : "Gambar"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => insertImage(e.target.files?.[0])} />
      </div>
      <div className="max-h-[32rem] overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
