import { useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function Editor({ content, onChange }) {
  const fileRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Image,
      Youtube.configure({ width: 640, height: 360 }),
      Placeholder.configure({ placeholder: 'Tell your story...' }),
    ],
    content,
    editorProps: {
      attributes: {
        class:
          'prose prose-neutral max-w-none min-h-[320px] p-4 focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) return null;

  const uploadImage = async file => {
    const body = new FormData();
    body.append('image', file);
    try {
      const { data } = await api.post('/uploads/image', body);
      editor.chain().focus().setImage({ src: data.url }).run();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const addLink = () => {
    const href = window.prompt('Link URL');
    if (href)
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
  };

  const addVideo = () => {
    const src = window.prompt('YouTube URL');
    if (src) editor.commands.setYoutubeVideo({ src });
  };

  const tools = [
    {
      label: 'Bold',
      run: () => editor.chain().focus().toggleBold().run(),
      on: () => editor.isActive('bold'),
    },
    {
      label: 'Italic',
      run: () => editor.chain().focus().toggleItalic().run(),
      on: () => editor.isActive('italic'),
    },
    {
      label: 'H2',
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      on: () => editor.isActive('heading', { level: 2 }),
    },
    {
      label: 'Quote',
      run: () => editor.chain().focus().toggleBlockquote().run(),
      on: () => editor.isActive('blockquote'),
    },
    {
      label: 'List',
      run: () => editor.chain().focus().toggleBulletList().run(),
      on: () => editor.isActive('bulletList'),
    },
    {
      label: 'Code',
      run: () => editor.chain().focus().toggleCodeBlock().run(),
      on: () => editor.isActive('codeBlock'),
    },
    {
      label: 'Link',
      run: addLink,
      on: () => editor.isActive('link'),
    },
    {
      label: 'Image',
      run: () => fileRef.current?.click(),
      on: () => false,
    },
    {
      label: 'Video',
      run: addVideo,
      on: () => false,
    },
  ];

  return (
    <div className="rounded-md border">
      <div className="flex flex-wrap gap-1 border-b p-2">
        {tools.map(t => (
          <Button
            key={t.label}
            type="button"
            size="sm"
            variant={t.on() ? 'default' : 'ghost'}
            onClick={t.run}
          >
            {t.label}
          </Button>
        ))}
      </div>
      <EditorContent editor={editor} />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => {
          if (e.target.files[0]) uploadImage(e.target.files[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
