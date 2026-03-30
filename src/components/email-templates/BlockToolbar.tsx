'use client';

import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Columns3,
  RectangleHorizontal,
  MoveVertical,
  ImageIcon,
  Stamp,
  MousePointer,
  ArrowUpRightSquare,
  CodeXml,
  Repeat2,
  Footprints,
  type LucideIcon,
} from 'lucide-react';

/** Duck-typed TipTap Editor — only the chain API subset we need. */
interface TipTapChain {
  focus: () => TipTapChain;
  toggleHeading: (attrs: { level: number }) => TipTapChain;
  toggleBulletList: () => TipTapChain;
  toggleOrderedList: () => TipTapChain;
  toggleBlockquote: () => TipTapChain;
  setHorizontalRule: () => TipTapChain;
  setColumns: () => TipTapChain;
  setSection: () => TipTapChain;
  setSpacer: (opts: { height: string }) => TipTapChain;
  setImage: (opts: { src: string }) => TipTapChain;
  setButton: () => TipTapChain;
  setLinkCard: () => TipTapChain;
  setHtmlCodeBlock: (opts: { language: string }) => TipTapChain;
  setRepeat: () => TipTapChain;
  setFooter: () => TipTapChain;
  setLogoImage: (opts: { src: string }) => TipTapChain;
  run: () => boolean;
}

export interface TipTapEditorFull {
  chain: () => TipTapChain;
  state: { selection: { head: number } };
}

interface BlockAction {
  label: string;
  icon: LucideIcon;
  action: (editor: TipTapEditorFull) => void;
}

interface BlockGroup {
  title: string;
  items: BlockAction[];
}

const BLOCK_GROUPS: BlockGroup[] = [
  {
    title: 'Content',
    items: [
      {
        label: 'Heading 1',
        icon: Heading1,
        action: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
      },
      {
        label: 'Heading 2',
        icon: Heading2,
        action: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
      },
      {
        label: 'Heading 3',
        icon: Heading3,
        action: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
      },
      {
        label: 'Bullet List',
        icon: List,
        action: (e) => e.chain().focus().toggleBulletList().run(),
      },
      {
        label: 'Ordered List',
        icon: ListOrdered,
        action: (e) => e.chain().focus().toggleOrderedList().run(),
      },
      {
        label: 'Blockquote',
        icon: Quote,
        action: (e) => e.chain().focus().toggleBlockquote().run(),
      },
      {
        label: 'Divider',
        icon: Minus,
        action: (e) => e.chain().focus().setHorizontalRule().run(),
      },
    ],
  },
  {
    title: 'Layout',
    items: [
      {
        label: 'Columns',
        icon: Columns3,
        action: (e) => e.chain().focus().setColumns().run(),
      },
      {
        label: 'Section',
        icon: RectangleHorizontal,
        action: (e) => e.chain().focus().setSection().run(),
      },
      {
        label: 'Spacer',
        icon: MoveVertical,
        action: (e) => e.chain().focus().setSpacer({ height: 'sm' }).run(),
      },
    ],
  },
  {
    title: 'Media & Actions',
    items: [
      {
        label: 'Image',
        icon: ImageIcon,
        action: (e) => e.chain().focus().setImage({ src: '' }).run(),
      },
      {
        label: 'Logo',
        icon: Stamp,
        action: (e) => e.chain().focus().setLogoImage({ src: '' }).run(),
      },
      {
        label: 'Button',
        icon: MousePointer,
        action: (e) => e.chain().focus().setButton().run(),
      },
      {
        label: 'Link Card',
        icon: ArrowUpRightSquare,
        action: (e) => e.chain().focus().setLinkCard().run(),
      },
    ],
  },
  {
    title: 'Advanced',
    items: [
      {
        label: 'HTML Block',
        icon: CodeXml,
        action: (e) => e.chain().focus().setHtmlCodeBlock({ language: 'html' }).run(),
      },
      {
        label: 'Repeat',
        icon: Repeat2,
        action: (e) => e.chain().focus().setRepeat().run(),
      },
      {
        label: 'Footer',
        icon: Footprints,
        action: (e) => e.chain().focus().setFooter().run(),
      },
    ],
  },
];

interface BlockToolbarProps {
  editor: TipTapEditorFull | null;
}

/**
 * Block insertion toolbar — renders clickable buttons for inserting
 * email blocks (headings, images, buttons, columns, etc.) at the
 * current cursor position. Complements the `/` slash command.
 *
 * Rendered via React portal INSIDE #mly-editor so that button clicks
 * don't blur the ProseMirror editor (ProseMirror preserves focus for
 * elements within its own DOM tree).
 */
export function BlockToolbar({ editor }: BlockToolbarProps) {
  if (!editor) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-secondary-200 px-4 py-2">
      {BLOCK_GROUPS.map((group) => (
        <div key={group.title} className="flex items-center gap-0.5">
          <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-secondary-400">
            {group.title}
          </span>
          {group.items.map((item) => (
            <button
              key={item.label}
              type="button"
              title={item.label}
              aria-label={item.label}
              onClick={() => item.action(editor)}
              className="rounded p-1.5 text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-ranger"
            >
              <item.icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
