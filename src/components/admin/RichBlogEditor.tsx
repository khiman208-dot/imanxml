"use client";

import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  FileCode2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  ImagePlus,
  Undo2,
  Redo2,
  Minus,
  RemoveFormatting,
  Eye,
  Pencil,
  Loader2,
} from "lucide-react";
import { compressImageFile, formatBytes } from "@/lib/image-compress";
import { uploadAdminImage } from "@/lib/admin-upload";

interface RichBlogEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export default function RichBlogEditor({ value, onChange }: RichBlogEditorProps) {
  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadNote, setUploadNote] = useState("");
  const imgInputRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      LinkExt.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      ImageExt.configure({
        HTMLAttributes: { class: "rounded-xl border border-white/10" },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder:
          "Tulis konten artikel profesional di sini... Gunakan toolbar di atas untuk heading, format teks, kutipan, daftar, tautan, atau sisipkan gambar terkompres.",
      }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  if (!editor) return null;

  const setLink = () => {
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Masukkan URL tautan (https://...):", prev);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const handleInsertImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingImg(true);
    setUploadNote("");
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 1400,
        maxHeight: 1400,
        quality: 0.84,
        mimeType: "image/webp",
      });

      const publicUrl = await uploadAdminImage("blog-images", "inline", compressed.file);
      editor.chain().focus().setImage({ src: publicUrl, alt: file.name }).run();
      setUploadNote(
        `Gambar disisipkan & dikompres: ${formatBytes(compressed.originalBytes)} → ${formatBytes(
          compressed.compressedBytes
        )}`
      );
    } catch (err) {
      alert(
        "Gagal upload gambar ke konten blog: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setUploadingImg(false);
    }
  };

  const plainText = editor.getText().trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;

  const ToolBtn = ({
    active,
    onClick,
    title,
    children,
  }: {
    active?: boolean;
    onClick: () => void;
    title: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs transition ${
        active
          ? "bg-[#ffd31b] text-black"
          : "text-zinc-300 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0a0b0f]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-[#14161e] p-2">
        <ToolBtn
          title="Undo"
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Redo"
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="h-4 w-4" />
        </ToolBtn>

        <span className="mx-1 h-5 w-px bg-white/10" />

        <ToolBtn
          title="Heading 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Heading1 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-4 w-4" />
        </ToolBtn>

        <span className="mx-1 h-5 w-px bg-white/10" />

        <ToolBtn
          title="Tebal (Bold)"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Miring (Italic)"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Garis Bawah (Underline)"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Coret (Strikethrough)"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolBtn>

        <span className="mx-1 h-5 w-px bg-white/10" />

        <ToolBtn
          title="Rata Kiri"
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeft className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Rata Tengah"
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenter className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Rata Kanan"
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRight className="h-4 w-4" />
        </ToolBtn>

        <span className="mx-1 h-5 w-px bg-white/10" />

        <ToolBtn
          title="Bullet List"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Numbered List"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Kutipan (Blockquote)"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Inline Code"
          active={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Code Block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <FileCode2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Garis Pemisah"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus className="h-4 w-4" />
        </ToolBtn>

        <span className="mx-1 h-5 w-px bg-white/10" />

        <ToolBtn
          title="Sisipkan Tautan"
          active={editor.isActive("link")}
          onClick={setLink}
        >
          <Link2 className="h-4 w-4" />
        </ToolBtn>

        <input
          ref={imgInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleInsertImage}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploadingImg}
          onClick={() => imgInputRef.current?.click()}
          title="Upload & Sisipkan Gambar (Auto Kompres)"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#ffd31b]/40 bg-[#ffd31b]/15 px-2.5 text-xs font-bold text-[#ffd31b] transition hover:bg-[#ffd31b] hover:text-black disabled:opacity-50"
        >
          {uploadingImg ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5" />
          )}
          Gambar
        </button>

        <ToolBtn
          title="Hapus Format"
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        >
          <RemoveFormatting className="h-4 w-4" />
        </ToolBtn>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPreviewMode((v) => !v)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition ${
              previewMode
                ? "bg-emerald-500 text-black"
                : "border border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10"
            }`}
          >
            {previewMode ? (
              <>
                <Pencil className="h-3.5 w-3.5" /> Mode Edit
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Pratinjau
              </>
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        {previewMode ? (
          <div
            className="blog-prose min-h-[320px]"
            dangerouslySetInnerHTML={{ __html: editor.getHTML() }}
          />
        ) : (
          <EditorContent editor={editor} className="blog-prose min-h-[320px]" />
        )}
      </div>

      {/* Status footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#14161e] px-3 py-2 text-[11px] text-zinc-400">
        <span>
          {wordCount} kata • Estimasi baca {Math.max(1, Math.ceil(wordCount / 180))} menit
        </span>
        {uploadNote && <span className="text-emerald-300">{uploadNote}</span>}
      </div>
    </div>
  );
}
