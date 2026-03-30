import { useState, useCallback } from 'react';

/** Narrow callback type matching react-hook-form's setValue for the designJson field only. */
type SetDesignJsonValue = (
  name: 'designJson',
  value: Record<string, unknown> | null,
  options?: { shouldValidate?: boolean },
) => void;

interface UseVisualEditorOptions {
  /** react-hook-form setValue — used to sync designJson into the form for Zod validation. */
  setValue: SetDesignJsonValue;
  /** Initial designJson from API (edit page). Null for new templates. */
  initialDesignJson?: Record<string, unknown> | null;
}

/**
 * Encapsulates the visual editor (Maily) ↔ HTML textarea mode toggle
 * and the dual-state bookkeeping (React state + react-hook-form state).
 *
 * Extracted to eliminate duplication between the create and edit pages.
 */
export function useVisualEditor({ setValue, initialDesignJson = null }: UseVisualEditorOptions) {
  const [isVisualMode, setIsVisualMode] = useState(
    initialDesignJson !== null && initialDesignJson !== undefined,
  );
  const [designJson, setDesignJson] = useState<Record<string, unknown> | null>(
    initialDesignJson ?? null,
  );

  /** Called by MailyEditor onChange (debounced) — captures the live TipTap JSON. */
  const handleDesignChange = useCallback(
    (json: Record<string, unknown>) => {
      setDesignJson(json);
      // Sync into form state so Zod superRefine sees designJson during validation
      setValue('designJson', json, { shouldValidate: false });
    },
    [setValue],
  );

  /** Switch from HTML textarea → Maily visual editor. */
  const activateVisualEditor = useCallback(() => {
    // Leave designJson null so Maily receives contentHtml instead,
    // importing any HTML the user already typed (best-effort parse).
    setDesignJson(null);
    setValue('designJson', null, { shouldValidate: false });
    setIsVisualMode(true);
  }, [setValue]);

  /** Switch from Maily visual editor → HTML textarea. */
  const deactivateVisualEditor = useCallback(() => {
    setDesignJson(null);
    setValue('designJson', null, { shouldValidate: false });
    setIsVisualMode(false);
  }, [setValue]);

  return {
    isVisualMode,
    designJson,
    setDesignJson,
    setIsVisualMode,
    handleDesignChange,
    activateVisualEditor,
    deactivateVisualEditor,
  } as const;
}
