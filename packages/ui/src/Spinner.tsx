import type { JSX } from '@solidjs/web';
import { omit } from 'solid-js';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  /** Accessible label (a `t()`'d string) — required so the spinner isn't silent. */
  label: string;
  /** Size variant. Defaults to `md`. */
  size?: SpinnerSize;
  class?: string;
}

/** A loading indicator. The label is SR-only; the ring honors reduced-motion. */
export function Spinner(props: SpinnerProps): JSX.Element {
  const rest = omit(props, 'label', 'size', 'class');
  const size = (): SpinnerSize => props.size ?? 'md';

  return (
    <span
      class={['spinner', `spinner--${size()}`, props.class]}
      role="status"
      aria-live="polite"
      {...rest}
    >
      <span class="sr-only">{props.label}</span>
    </span>
  );
}
