import type { JSX } from '@solidjs/web';
import { omit, Show } from 'solid-js';

export interface TextFieldProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
  /** Field id — ties the label to the input for a11y. */
  id: string;
  /** Visible label text (a `t()`'d string from the caller). */
  label: string;
  /** Optional validation message; presence sets `aria-invalid`. */
  error?: string;
}

/**
 * A labelled text input. Presentational + a11y wiring only: the label is bound
 * to the input, the error is announced, and the value/handlers pass through.
 */
export function TextField(props: TextFieldProps): JSX.Element {
  const rest = omit(props, 'id', 'label', 'error', 'class');
  const errorId = (): string => `${props.id}-error`;
  return (
    <div class={['field', props.class]}>
      <label class="field__label" for={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        class="input"
        aria-invalid={props.error ? 'true' : undefined}
        aria-describedby={props.error ? errorId() : undefined}
        {...rest}
      />
      <Show when={props.error}>
        <span id={errorId()} class="field__error">
          {props.error}
        </span>
      </Show>
    </div>
  );
}
