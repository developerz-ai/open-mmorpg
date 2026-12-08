import type { JSX } from '@solidjs/web';
import { omit } from 'solid-js';

/** Visual weight of the button. Roles map to semantic theme tokens. */
export type ButtonVariant = 'primary' | 'ghost';

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

/**
 * The one shared button. SRP: styling by role only, no raw colors. Consumers
 * pass through native button attributes; `variant` selects the token set.
 */
export function Button(props: ButtonProps): JSX.Element {
  const rest = omit(props, 'variant', 'class', 'children');
  const variant = (): ButtonVariant => props.variant ?? 'primary';
  return (
    <button type="button" class={['omm-btn', `omm-btn--${variant()}`, props.class]} {...rest}>
      {props.children}
    </button>
  );
}
