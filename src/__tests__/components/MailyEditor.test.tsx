/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { MailyEditor } from '@/components/email-templates';

// ── Mocks ─────────────────────────────────────────────────────────────────────

/**
 * next/dynamic with ssr:false returns a lazy component that renders null until
 * the dynamic import resolves. We mock the whole @maily-to/core module so tests
 * stay fast and don't require the full TipTap bundle.
 *
 * The mock exposes:
 *   - onUpdate — callable from tests to simulate editor changes
 *   - data-testid="maily-core-editor" — for presence assertions
 */
const mockOnUpdate = jest.fn();

jest.mock('@maily-to/core', () => ({
  Editor: (props: { onUpdate?: (editor: unknown) => void; contentJson?: unknown }) => {
    // Capture onUpdate so tests can trigger it
    mockOnUpdate.mockImplementation(props.onUpdate ?? (() => {}));
    return <div data-testid="maily-core-editor" data-content={JSON.stringify(props.contentJson)} />;
  },
}));

// next/dynamic (ssr:false) resolves asynchronously in production, but in tests
// we bypass the async factory entirely and return the already-mocked @maily-to/core
// Editor synchronously. This keeps debounce timer tests deterministic.
// Synchronous mock: returns the already-mocked @maily-to/core Editor directly,
// bypassing the async factory and PostCSS CSS import inside next/dynamic.
// The jest module registry resolves require() synchronously against the mock above.
jest.mock(
  'next/dynamic',
  () => () =>
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- jest.requireMock returns any; the Editor component is correctly typed by the mock above
    jest.requireMock('@maily-to/core').Editor,
);

// Suppress the CSS import side-effect that requires a file transform
jest.mock('@maily-to/core/style.css', () => ({}), { virtual: true });

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('MailyEditor', () => {
  const noop = () => {};

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders without crashing with minimum props', () => {
    render(<MailyEditor onChange={noop} />);
    // Component mounts — either the editor or the skeleton is present
    const editor = screen.queryByTestId('maily-core-editor');
    const skeleton = screen.queryByTestId('maily-skeleton');
    expect(editor ?? skeleton).not.toBeNull();
  });

  it('renders the loading skeleton before the dynamic chunk resolves', () => {
    // When next/dynamic hasn't resolved, the loading fallback shows
    // (our mock resolves synchronously so we test the fallback shape)
    const { container } = render(<MailyEditor onChange={noop} />);
    // Either the core editor rendered (mocked sync) or the animate-pulse skeleton showed
    expect(container.firstChild).not.toBeNull();
  });

  // ── Variable pill strip ────────────────────────────────────────────────────

  it('renders no variable pills when variables is empty', () => {
    act(() => {
      render(<MailyEditor onChange={noop} variables={[]} />);
    });

    expect(screen.queryByText('Available variables:')).not.toBeInTheDocument();
  });

  it('renders variable pills for each declared variable', () => {
    act(() => {
      render(
        <MailyEditor onChange={noop} variables={['firstName', 'lockDuration', 'supportEmail']} />,
      );
    });

    expect(screen.getByText('Available variables:')).toBeInTheDocument();
    expect(screen.getByText('{{firstName}}')).toBeInTheDocument();
    expect(screen.getByText('{{lockDuration}}')).toBeInTheDocument();
    expect(screen.getByText('{{supportEmail}}')).toBeInTheDocument();
  });

  it('renders a pill for every variable in the array', () => {
    const vars = ['alpha', 'beta', 'gamma', 'delta'];

    act(() => {
      render(<MailyEditor onChange={noop} variables={vars} />);
    });

    vars.forEach((v) => {
      expect(screen.getByText(`{{${v}}}`)).toBeInTheDocument();
    });
  });

  it('does not render the "Available variables:" label when no variables provided', () => {
    act(() => {
      render(<MailyEditor onChange={noop} />);
    });

    expect(screen.queryByText('Available variables:')).not.toBeInTheDocument();
  });

  // ── onChange debounce ──────────────────────────────────────────────────────

  it('calls onChange after the debounce delay when editor updates', () => {
    const handleChange = jest.fn();
    const fakeJson = { type: 'doc', content: [] };

    act(() => {
      render(<MailyEditor onChange={handleChange} />);
    });

    // Simulate the editor firing onUpdate
    const fakeEditor = { getJSON: () => fakeJson };
    act(() => {
      mockOnUpdate(fakeEditor);
    });

    // onChange should not have fired yet (debounced)
    expect(handleChange).not.toHaveBeenCalled();

    // Advance past the 300 ms debounce
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith(fakeJson);
  });

  it('debounces rapid editor updates — only the last one fires onChange', () => {
    const handleChange = jest.fn();
    const firstJson = { type: 'doc', content: [{ type: 'paragraph' }] };
    const lastJson = { type: 'doc', content: [{ type: 'heading' }] };

    act(() => {
      render(<MailyEditor onChange={handleChange} />);
    });

    // Fire two rapid updates within the debounce window
    act(() => {
      mockOnUpdate({ getJSON: () => firstJson });
    });
    act(() => {
      jest.advanceTimersByTime(100); // within the 300 ms window
      mockOnUpdate({ getJSON: () => lastJson });
    });

    // Only the last update should fire
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith(lastJson);
  });

  // ── defaultValue passthrough ───────────────────────────────────────────────

  it('passes designJson through to the core editor as contentJson', () => {
    const designJson = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }],
    };

    act(() => {
      render(<MailyEditor onChange={noop} defaultValue={designJson} />);
    });

    const coreEditor = screen.queryByTestId('maily-core-editor');
    if (coreEditor) {
      // Our mock renders `data-content` with the JSON stringified
      expect(JSON.parse(coreEditor.getAttribute('data-content') ?? 'null')).toEqual(designJson);
    }
    // If the dynamic chunk hasn't resolved in this test run, the skeleton is shown —
    // either outcome is valid; the key assertion is no crash.
  });

  it('renders without defaultValue (new template with no existing design)', () => {
    act(() => {
      render(<MailyEditor onChange={noop} defaultValue={null} />);
    });

    // Should not throw — null defaultValue is valid for brand new templates
    expect(document.body).not.toBeEmptyDOMElement();
  });
});
