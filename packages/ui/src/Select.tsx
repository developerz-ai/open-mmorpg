import type { JSX } from '@solidjs/web';
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  omit,
  Show,
  useContext,
} from 'solid-js';

interface SelectContextValue {
  value: () => string | undefined;
  select: (value: string) => void;
  close: () => void;
  registerOption: (value: string, element: HTMLDivElement) => () => void;
  focusNext: (direction: 1 | -1) => void;
}

const SelectContext = createContext<SelectContextValue>();

function useSelectContext(): SelectContextValue {
  const ctx = useContext(SelectContext);
  if (!ctx) throw new Error('SelectOption must be used inside Select');
  return ctx;
}

export interface SelectProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Currently selected value. */
  value: string | undefined;
  /** Fired when selection changes. */
  onChange: (value: string) => void;
  /** Field id — ties the label to the select for a11y. */
  id: string;
  /** Visible label text (a `t()`'d string from the caller). */
  label: string;
  /** Optional placeholder when no value is selected. */
  placeholder?: string;
  /** Optional validation message; presence sets `aria-invalid`. */
  error?: string;
}

/**
 * A dropdown select with keyboard navigation. Arrows move focus, Enter selects,
 * Escape closes. Controlled component — parent owns the selected value.
 */
export function Select(props: SelectProps) {
  const rest = omit(
    props,
    'value',
    'onChange',
    'id',
    'label',
    'placeholder',
    'error',
    'class',
    'children',
  );
  const errorId = (): string => `${props.id}-error`;
  const labelId = (): string => `${props.id}-label`;
  const listboxId = (): string => `${props.id}-listbox`;

  const [isOpen, setIsOpen] = createSignal(false);
  let triggerEl: HTMLDivElement | undefined;
  const [highlightedIndex, setHighlightedIndex] = createSignal<number>(-1);

  const options: { value: string; element: HTMLDivElement }[] = [];
  // Options only exist while the listbox is open; their labels outlive it so
  // the closed trigger can still name the selected value.
  const labels = new Map<string, string>();

  const registerOption = (value: string, element: HTMLDivElement) => {
    options.push({ value, element });
    labels.set(value, element.textContent?.trim() ?? '');
    return () => {
      const idx = options.findIndex((o) => o.value === value);
      if (idx >= 0) options.splice(idx, 1);
    };
  };

  const focusNext = (direction: 1 | -1) => {
    if (options.length === 0) return;
    const current = highlightedIndex();
    let next = current + direction;
    if (next < 0) next = options.length - 1;
    if (next >= options.length) next = 0;
    setHighlightedIndex(next);
    options[next]?.element.focus();
  };

  const select = (value: string) => {
    props.onChange(value);
    setIsOpen(false);
    setHighlightedIndex(-1);
    triggerEl?.focus();
  };

  const close = () => {
    setIsOpen(false);
    setHighlightedIndex(-1);
    triggerEl?.focus();
  };

  const contextValue: SelectContextValue = {
    value: () => props.value,
    select,
    close,
    registerOption,
    focusNext,
  };

  const displayLabel = createMemo(() => {
    if (!props.value) return props.placeholder ?? 'Select...';
    return labels.get(props.value) ?? props.placeholder ?? 'Select...';
  });

  const handleTriggerClick = () => {
    const opening = !isOpen();
    setIsOpen(opening);
    if (opening) {
      // Focus first option on open
      queueMicrotask(() => {
        options[0]?.element.focus();
        setHighlightedIndex(0);
      });
    }
  };

  const handleTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen(!isOpen());
    } else if (e.key === 'ArrowDown' && isOpen()) {
      e.preventDefault();
      focusNext(1);
    } else if (e.key === 'ArrowUp' && isOpen()) {
      e.preventDefault();
      focusNext(-1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  };

  createEffect(isOpen, (open) => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!triggerEl?.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  });

  return (
    <div class={['field', props.class]} {...rest}>
      {/* `for` only names a LABELABLE element; the trigger below is a div with
       * role=combobox, so the label never reached it and every Select
       * announced as an unnamed combobox. `aria-labelledby` is the wiring that
       * gives the accessible name — and the onClick focuses the trigger, since
       * `for` on a non-labelable div can't. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: a <label> is never in the
       * tab order, so a keyboard handler here is unreachable — clicking is a
       * pointer-only affordance mirroring native `<label for>`; keyboard users
       * focus the combobox directly. */}
      <label class="field__label" id={labelId()} for={props.id} onClick={() => triggerEl?.focus()}>
        {props.label}
      </label>
      {/* biome-ignore lint/a11y/useFocusableInteractive: focusable via `tabindex` —
       * Solid 2 spells built-in attributes lowercase, which this rule (it looks
       * for React's `tabIndex`) does not recognise. */}
      <div
        ref={triggerEl}
        id={props.id}
        role="combobox"
        aria-labelledby={labelId()}
        tabindex={0}
        aria-haspopup="listbox"
        aria-expanded={isOpen() ? 'true' : 'false'}
        aria-controls={listboxId()}
        aria-invalid={props.error ? 'true' : undefined}
        aria-describedby={props.error ? errorId() : undefined}
        class={['select-trigger', props.error && 'select-trigger--invalid']}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
      >
        <span class="select-trigger__label">{displayLabel()}</span>
        <span class="select-trigger__icon" aria-hidden="true">
          ▼
        </span>
      </div>
      <SelectContext value={contextValue}>
        <Show when={isOpen()}>
          <div id={listboxId()} role="listbox" class="select-listbox">
            {props.children}
          </div>
        </Show>
      </SelectContext>
      <Show when={props.error}>
        <span id={errorId()} class="field__error">
          {props.error}
        </span>
      </Show>
    </div>
  );
}

export interface SelectOptionProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Option value — passed back to onChange. */
  value: string;
}

/**
 * A single option inside Select. Registers itself with parent, receives
 * keyboard focus, handles click/Enter selection.
 */
export function SelectOption(props: SelectOptionProps) {
  const rest = omit(props, 'value', 'class', 'children');
  const ctx = useSelectContext();
  let elementRef: HTMLDivElement | undefined;

  createEffect(
    () => props.value,
    (value) => (elementRef ? ctx.registerOption(value, elementRef) : undefined),
  );

  const isSelected = () => ctx.value() === props.value;

  const handleClick = () => ctx.select(props.value);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      ctx.select(props.value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      ctx.close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      ctx.focusNext(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      ctx.focusNext(-1);
    }
  };

  return (
    // biome-ignore lint/a11y/useFocusableInteractive: focusable via lowercase `tabindex` (see the trigger above).
    <div
      ref={elementRef}
      role="option"
      aria-selected={isSelected() ? 'true' : 'false'}
      tabindex={-1}
      class={['select-option', isSelected() && 'select-option--selected', props.class]}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {props.children}
    </div>
  );
}
