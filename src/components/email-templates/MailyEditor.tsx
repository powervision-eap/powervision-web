'use client';

import dynamic from 'next/dynamic';
import { useRef, useEffect, useCallback, type ComponentType } from 'react';
import type { EditorProps } from '@maily-to/core';

/** Milliseconds to wait after the last keystroke before firing onChange. */
const DEBOUNCE_DELAY_MS = 300;

/** Duck-typed subset of the TipTap Editor instance returned by onUpdate. */
interface TipTapEditorInstance {
  getJSON: () => Record<string, unknown>;
}

export interface MailyEditorProps {
  /** Initial TipTap JSON document (stored as designJson on the template entity). */
  defaultValue?: Record<string, unknown> | null;
  /**
   * Variable names declared on this template (e.g. ['firstName', 'accountName']).
   * Rendered as a reference pill strip above the editor canvas so authors can
   * see which placeholders are available without leaving the editing surface.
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
      className="min-h-96 animate-pulse rounded-xl border-2 border-secondary-200 bg-secondary-50"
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
    if (document.getElementById(LINK_ID)) return; // already injected

    const link = document.createElement('link');
    link.id = LINK_ID;
    link.rel = 'stylesheet';
    link.href = '/maily-editor.css';
    document.head.appendChild(link);

    // No cleanup — the stylesheet is shared across all MailyEditor instances on
    // the page; removing it on unmount would break other mounted editors.
  }, []);
}

/**
 * Lazily loads the Maily editor bundle (≈1.3 MB) on the client only.
 * TipTap relies on `document`/`window`, which are unavailable during SSR.
 */
const MailyCoreEditor = dynamic<EditorProps>(
  async () => {
    const { Editor } = await import('@maily-to/core');
    // Editor satisfies EditorProps — cast required because dynamic() needs ComponentType.
    return Editor as ComponentType<EditorProps>;
  },
  { ssr: false, loading: () => <MailyEditorSkeleton /> },
);

/**
 * Thin React wrapper around the Maily visual email editor.
 *
 * Features:
 * - SSR-safe via next/dynamic (ssr: false)
 * - Debounced onChange — prevents hammering the form state on every keystroke
 * - Unmount cleanup — pending debounce timer is cleared to prevent post-unmount
 *   state updates that would trigger "can't perform a state update on unmounted
 *   component" React warnings
 * - Variable reference strip — shows available {{variable}} placeholders above
 *   the canvas so authors don't have to remember them
 */
export function MailyEditor({ defaultValue, variables = [], onChange }: MailyEditorProps) {
  useMailyEditorStyles();

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Store onChange in a ref so the debounced callback always calls the latest
  // version without needing to re-create the handleUpdate callback.
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Clear pending debounce on unmount — prevents post-unmount state updates.
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleUpdate = useCallback((editor: TipTapEditorInstance) => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      onChangeRef.current(editor.getJSON());
    }, DEBOUNCE_DELAY_MS);
  }, []);

  return (
    <div className="space-y-2">
      {variables.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-secondary-500">Available variables:</span>
          {variables.map((v) => (
            <code
              key={v}
              className="rounded-xl border-2 border-secondary-200 bg-secondary-50 px-1.5 py-0.5 text-xs text-ranger"
            >
              {`{{${v}}}`}
            </code>
          ))}
        </div>
      )}
      <div className="overflow-hidden rounded-xl border-2 border-secondary-200 bg-white">
        <MailyCoreEditor
          contentJson={defaultValue ?? undefined}
          onUpdate={handleUpdate as EditorProps['onUpdate']}
          config={{ hasMenuBar: true, immediatelyRender: false }}
        />
      </div>
    </div>
  );
}
