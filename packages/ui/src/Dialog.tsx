import type { JSX } from '@solidjs/web';
import { Dynamic } from '@solidjs/web';
import { createEffect, omit, Show } from 'solid-js';

export interface DialogProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'isOpen'> {
  /** Whether the dialog is open. */
  isOpen: boolean;
  /** Called when dialog should close (button click, escape key, overlay click). */
  onClose: () => void;
  /** Optional title for accessibility (set via DialogTitle). */
  titleId?: string;
  /** Optional description ID for accessibility. */
  descriptionId?: string;
  /** Whether clicking the overlay should close the dialog. Default: true. */
  dismissable?: boolean;
}

/**
 * A modal dialog with overlay, focus trap, and escape key handling. Compound
 * component: use DialogTitle and DialogContent as children. Fully controlled:
 * parent owns open state via isOpen/onClose.
 */
export function Dialog(props: DialogProps) {
  const rest = omit(
    props,
    'isOpen',
    'onClose',
    'titleId',
    'descriptionId',
    'dismissable',
    'class',
    'children',
  );

  let overlayEl: HTMLDivElement | undefined;
  let dialogEl: HTMLDivElement | undefined;

  const dismissable = () => props.dismissable ?? true;
  const close = () => {
    if (dismissable()) {
      props.onClose();
    }
  };

  // Handle escape key
  createEffect(
    () => props.isOpen,
    (isOpen) => {
      if (!isOpen) return;
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        }
      };
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    },
  );

  // Focus trap and body scroll lock
  createEffect(
    () => props.isOpen,
    (isOpen) => {
      if (!isOpen) return;
      // Dialog opened: save previously focused element, lock body scroll, trap focus
      const previouslyFocused = document.activeElement as HTMLElement | null;
      // Find first focusable element
      const focusable = dialogEl?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      focusable?.focus();

      document.body.style.overflow = 'hidden';

      // Dialog closed: restore body scroll, return focus to trigger
      return () => {
        document.body.style.overflow = '';
        queueMicrotask(() => previouslyFocused?.focus());
      };
    },
  );

  // Focus trap: keep Tab cycles within dialog
  createEffect(
    () => props.isOpen,
    (isOpen) => {
      const dialog = dialogEl;
      if (!isOpen || !dialog) return;

      const handleTab = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return;
        const focusable = dialog.querySelectorAll<
          HTMLButtonElement | HTMLAnchorElement | HTMLInputElement
        >('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const first = focusable[0] as HTMLElement;
        const last = focusable[focusable.length - 1] as HTMLElement;

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      };

      dialog.addEventListener('keydown', handleTab);
      return () => dialog.removeEventListener('keydown', handleTab);
    },
  );

  const handleOverlayClick = (e: MouseEvent) => {
    if (e.target === overlayEl) {
      close();
    }
  };

  const handleOverlayKeyDown = (e: KeyboardEvent) => {
    if (e.target !== overlayEl) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      close();
    }
  };

  return (
    <Show when={props.isOpen}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Overlay click-to-close is intentional */}
      <div
        ref={overlayEl}
        class={['dialog-overlay', props.class]}
        onClick={handleOverlayClick}
        onKeyDown={handleOverlayKeyDown}
        {...rest}
      >
        <div
          ref={dialogEl}
          role="dialog"
          aria-modal="true"
          aria-labelledby={props.titleId}
          aria-describedby={props.descriptionId}
          class="dialog-content"
        >
          {props.children}
        </div>
      </div>
    </Show>
  );
}

export interface DialogTitleProps extends JSX.HTMLAttributes<HTMLHeadingElement> {
  /** Heading level (default: 2). */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * Dialog heading. Sets the accessible name; use exactly one per dialog.
 */
export function DialogTitle(props: DialogTitleProps) {
  const rest = omit(props, 'level', 'class', 'children', 'id');
  const level = () => props.level ?? 2;
  const id = () => props.id ?? 'omm-dialog-title';

  return (
    <Dynamic component={`h${level()}`} id={id()} class={['dialog-title', props.class]} {...rest}>
      {props.children}
    </Dynamic>
  );
}

export interface DialogContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}

/**
 * Dialog content area. Can contain any content; for scrollable content,
 * use native overflow:auto.
 */
export function DialogContent(props: DialogContentProps) {
  const rest = omit(props, 'class', 'children');
  return (
    <div class={['dialog-body', props.class]} {...rest}>
      {props.children}
    </div>
  );
}

export interface DialogActionsProps extends JSX.HTMLAttributes<HTMLDivElement> {}

/**
 * Dialog footer for action buttons. Right-aligned by convention.
 */
export function DialogActions(props: DialogActionsProps) {
  const rest = omit(props, 'class', 'children');
  return (
    <div class={['dialog-actions', props.class]} {...rest}>
      {props.children}
    </div>
  );
}
