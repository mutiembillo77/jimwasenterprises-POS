// ActionButton - a button that shows a progress spinner while its async
// onClick handler is running. Works two ways:
//   1. Uncontrolled: pass an async onClick and the button tracks the returned
//      promise automatically, disabling itself and showing a spinner.
//   2. Controlled: pass an explicit `loading` prop to drive the spinner from
//      external state (e.g. a shared `saving` flag).

import { useState, useRef, useCallback } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ActionButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  /** Click handler. If it returns a promise the button shows a spinner until it settles. */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
  /** Externally-controlled loading state. When provided it overrides the internal tracking. */
  loading?: boolean;
  /** Optional label shown while loading (defaults to the normal children). */
  loadingText?: ReactNode;
  /** Extra classes for the spinner (e.g. sizing). */
  spinnerClassName?: string;
  children: ReactNode;
}

export function ActionButton({
  onClick,
  loading,
  loadingText,
  spinnerClassName = 'h-4 w-4',
  disabled,
  children,
  className = '',
  type = 'button',
  ...rest
}: ActionButtonProps) {
  const [internalLoading, setInternalLoading] = useState(false);
  const mounted = useRef(true);

  const isControlled = loading !== undefined;
  const isLoading = isControlled ? loading : internalLoading;

  const handleClick = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!onClick || isLoading) return;
      const result = onClick(e);
      // Only track promises when uncontrolled; controlled callers manage their own flag.
      if (!isControlled && result && typeof (result as Promise<unknown>).then === 'function') {
        setInternalLoading(true);
        try {
          await result;
        } finally {
          if (mounted.current) setInternalLoading(false);
        }
      }
    },
    [onClick, isLoading, isControlled]
  );

  return (
    <button
      {...rest}
      type={type}
      onClick={handleClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`${className}${isLoading ? ' cursor-wait' : ''}`}
    >
      {isLoading && (
        <span
          role="status"
          aria-hidden="true"
          className={`${spinnerClassName} mr-2 inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent align-[-0.125em]`}
        />
      )}
      {isLoading && loadingText !== undefined ? loadingText : children}
    </button>
  );
}
