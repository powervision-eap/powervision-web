'use client';

import dynamic from 'next/dynamic';
import ReactDOM from 'react-dom';
import React, { useRef, useState, useEffect, useCallback, type ComponentType } from 'react';
import type { EditorProps } from '@maily-to/core';
import type { BlockGroupItem } from '@maily-to/core/blocks';
import { BlockToolbar, type TipTapEditorFull } from './BlockToolbar';

/** Milliseconds to wait after the last keystroke before firing onChange. */
const DEBOUNCE_DELAY_MS = 300;

/** Duck-typed subset of the TipTap Editor instance returned by onUpdate. */
interface TipTapEditorInstance {
  getJSON: () => Record<string, unknown>;
}

/** Props for the inner dynamic component — adds onImageUpload to EditorProps.
 *  onCreate is already on EditorProps but listed here for clarity. */
type InnerEditorProps = EditorProps & {
  onImageUpload: (file: Blob) => Promise<string>;
};

export interface MailyEditorProps {
  /** Initial TipTap JSON document (stored as designJson on the template entity). */
  defaultValue?: Record<string, unknown> | null;
  /**
   * Raw HTML to pre-populate the editor when no designJson exists yet.
   * Maily will parse what it can — complex email HTML (tables, inline styles)
   * is simplified to editable blocks. Used when switching legacy templates to
   * visual mode so the user isn't starting from a completely blank canvas.
   */
  contentHtml?: string;
  /**
   * Variable names declared on this template (e.g. ['firstName', 'accountName']).
   * Rendered as a reference pill strip above the editor canvas.
   */
  variables?: string[];
  /** Called with the updated TipTap JSON document after each edit (debounced 300 ms). */
  onChange: (json: Record<string, unknown>) => void;
}

function MailyEditorSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading visual editor"
      className="min-h-[560px] animate-pulse rounded-xl border-2 border-secondary-200 bg-secondary-50"
    />
  );
}

/**
 * Injects the Maily editor CSS as a <link> tag the first time the editor mounts.
 *
 * WHY NOT `await import('@maily-to/core/style.css')`:
 * @maily-to/core ships Tailwind v4 CSS (`@layer base { ... }` nested inside
 * `#mly-editor { ... }`). PowerVision uses Tailwind v3, whose PostCSS plugin
 * intercepts all `@layer` rules and throws:
 *   "SyntaxError: @layer base is used but no matching @tailwind base directive"
 * when the file passes through webpack. Serving from `public/` bypasses PostCSS
 * entirely. The file is copied there by `scripts/copy-maily-css.mjs` (postinstall).
 */
function useMailyEditorStyles() {
  useEffect(() => {
    const LINK_ID = 'maily-editor-styles';
    if (document.getElementById(LINK_ID)) return;

    const link = document.createElement('link');
    link.id = LINK_ID;
    link.rel = 'stylesheet';
    link.href = '/maily-editor.css';
    document.head.appendChild(link);
  }, []);
}

/**
 * Lazily loads the Maily editor, all block types, and ImageUploadExtension
 * together in a single dynamic chunk (ssr: false — TipTap requires DOM APIs).
 *
 * All blocks are grouped and exposed via the slash command `/`:
 *   Content  — text, headings, lists, blockquote, divider
 *   Layout   — columns, section, spacer
 *   Media    — image (drag & drop), logo, inline image
 *   Actions  — button, link card
 *   Advanced — HTML block, repeat, footer
 *
 * ImageUploadExtension handles both drag-and-drop AND paste of images,
 * converting them to base64 data URLs (no upload server required).
 */
const MailyCoreEditor = dynamic<InnerEditorProps>(
  async () => {
    const [{ Editor }, allBlocks, { ImageUploadExtension }] = await Promise.all([
      import('@maily-to/core'),
      import('@maily-to/core/blocks'),
      import('@maily-to/core/extensions'),
    ]);

    const BLOCK_GROUPS: BlockGroupItem[] = [
      {
        title: 'Content',
        commands: [
          allBlocks.text,
          allBlocks.heading1,
          allBlocks.heading2,
          allBlocks.heading3,
          allBlocks.bulletList,
          allBlocks.orderedList,
          allBlocks.blockquote,
          allBlocks.divider,
          allBlocks.hardBreak,
          allBlocks.clearLine,
        ],
      },
      {
        title: 'Layout',
        commands: [allBlocks.columns, allBlocks.section, allBlocks.spacer],
      },
      {
        title: 'Media',
        commands: [allBlocks.image, allBlocks.logo, allBlocks.inlineImage],
      },
      {
        title: 'Actions',
        commands: [allBlocks.button, allBlocks.linkCard],
      },
      {
        title: 'Advanced',
        commands: [allBlocks.htmlCodeBlock, allBlocks.repeat, allBlocks.footer],
      },
    ];

    /**
     * Inner component — created inside the dynamic loader so it has access
     * to the lazily-imported Editor, BLOCK_GROUPS, and ImageUploadExtension.
     *
     * The BlockToolbar is rendered via React portal INSIDE #mly-editor so that
     * toolbar button clicks don't blur the ProseMirror editor. ProseMirror only
     * preserves focus for elements within its own DOM tree.
     */
    function MailyWithAllFeatures({ onImageUpload, ...props }: InnerEditorProps) {
      const [innerEditor, setInnerEditor] = useState<TipTapEditorFull | null>(null);
      const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

      // Extensions are stable unless onImageUpload identity changes.
      const extensions = React.useMemo(
        () => [ImageUploadExtension.configure({ onImageUpload })],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
      );

      const handleInnerCreate = React.useCallback(
        (editor: unknown) => {
          const typed = editor as TipTapEditorFull;
          setInnerEditor(typed);

          // Create a portal container inside #mly-editor, before the body div.
          // This keeps the BlockToolbar in the editor's DOM tree so clicks
          // don't cause ProseMirror to lose focus.
          const mlyEditor = document.getElementById('mly-editor');
          if (mlyEditor) {
            let container = document.getElementById('block-toolbar-portal');
            if (!container) {
              container = document.createElement('div');
              container.id = 'block-toolbar-portal';
              const bodyDiv = mlyEditor.querySelector('.mly-editor-body');
              if (bodyDiv) {
                mlyEditor.insertBefore(container, bodyDiv);
              } else {
                mlyEditor.appendChild(container);
              }
            }
            setPortalTarget(container);
          }

          // Forward to the outer onCreate (MailyEditor's handleCreate)
          props.onCreate?.(editor as Parameters<NonNullable<EditorProps['onCreate']>>[0]);
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [props.onCreate],
      );

      // Clean up portal container on unmount
      React.useEffect(() => {
        return () => {
          document.getElementById('block-toolbar-portal')?.remove();
        };
      }, []);

      return (
        <>
          <Editor
            {...props}
            onCreate={handleInnerCreate as EditorProps['onCreate']}
            blocks={BLOCK_GROUPS}
            extensions={extensions}
            config={{
              hasMenuBar: true,
              immediatelyRender: false,
              wrapClassName: 'mly-editor-wrap',
              toolbarClassName: 'mly-editor-toolbar',
              bodyClassName: 'mly-editor-body',
              contentClassName: 'mly-editor-content min-h-[460px]',
            }}
          />
          {portalTarget &&
            innerEditor &&
            ReactDOM.createPortal(<BlockToolbar editor={innerEditor} />, portalTarget)}
        </>
      );
    }

    return MailyWithAllFeatures as ComponentType<InnerEditorProps>;
  },
  { ssr: false, loading: () => <MailyEditorSkeleton /> },
);

/**
 * Converts a dropped or pasted image Blob to a base64 data URL.
 * This avoids the need for a file-upload API endpoint — images are embedded
 * directly in the template HTML when rendered by @maily-to/render.
 *
 * NOTE: Large images will bloat the stored JSON/HTML. A future improvement
 * would upload to Azure Blob Storage and store the URL instead.
 */
function toBase64DataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Thin React wrapper around the Maily visual email editor.
 *
 * Features:
 * - All block types via slash command `/` (content, layout, media, actions, advanced)
 * - Image drag & drop and paste → base64 embedded (no upload server needed)
 * - SSR-safe via next/dynamic (ssr: false)
 * - Debounced onChange — 300 ms after last keystroke
 * - Unmount cleanup — pending debounce timer is cancelled
 * - Variable reference strip above the canvas
 */
export function MailyEditor({
  defaultValue,
  contentHtml,
  variables = [],
  onChange,
}: MailyEditorProps) {
  useMailyEditorStyles();

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  /** Fires on TipTap editor creation — captures initial JSON for Zod validation. */
  const handleCreate = useCallback(
    (editor: unknown) => {
      const typedEditor = editor as TipTapEditorInstance;
      // Fire onChange immediately with the initial document state so the parent
      // form has a non-null designJson even if the user hasn't typed yet.
      // Without this, submitting right after activating visual mode fails
      // Zod validation because designJson is still null.
      onChangeRef.current(typedEditor.getJSON());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const handleUpdate = useCallback((editor: TipTapEditorInstance) => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      onChangeRef.current(editor.getJSON());
    }, DEBOUNCE_DELAY_MS);
  }, []);

  return (
    <div className="space-y-3">
      {/* Variable reference strip */}
      {variables.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-secondary-500">Variables:</span>
          {variables.map((v) => (
            <code
              key={v}
              className="rounded-lg border border-secondary-200 bg-secondary-50 px-1.5 py-0.5 font-mono text-xs text-ranger"
            >
              {`{{${v}}}`}
            </code>
          ))}
        </div>
      )}

      {/* Hint */}
      <p className="text-xs text-secondary-400">
        Type{' '}
        <kbd className="rounded border border-secondary-200 bg-secondary-50 px-1 py-0.5 font-mono text-xs">
          /
        </kbd>{' '}
        to insert a block or use the toolbar buttons below. Click any content to see formatting
        options. Drag &amp; drop images directly onto the canvas.
      </p>

      {/* Editor canvas — no overflow-hidden: Maily bubble menus (Tippy.js)
          are appended to #mly-editor and must not be clipped. */}
      <div className="rounded-xl border-2 border-secondary-200 bg-white">
        <MailyCoreEditor
          contentJson={defaultValue ?? undefined}
          contentHtml={
            defaultValue === null || defaultValue === undefined ? contentHtml : undefined
          }
          onCreate={handleCreate as EditorProps['onCreate']}
          onUpdate={handleUpdate as EditorProps['onUpdate']}
          onImageUpload={toBase64DataUrl}
        />
      </div>
    </div>
  );
}
