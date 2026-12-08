import type { JSX } from '@solidjs/web';
import { createContext, createEffect, createMemo, omit, Show, useContext } from 'solid-js';

interface TabsContextValue {
  value: () => string | undefined;
  select: (value: string) => void;
  registerTab: (value: string, element: HTMLButtonElement) => () => void;
  focusNext: (direction: 1 | -1) => void;
  focusFirst: () => void;
  focusLast: () => void;
}

const TabsContext = createContext<TabsContextValue>();

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tab compound components must be used inside Tabs');
  return ctx;
}

export interface TabsProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Currently selected tab value. */
  value: string | undefined;
  /** Fired when tab selection changes. */
  onChange: (value: string) => void;
}

/**
 * Tab container with keyboard navigation. Compound component: use TabList,
 * Tab, and TabPanel as children. Controlled component — parent owns selected
 * value via value/onChange.
 *
 * Keyboard: Arrow Left/Right move between tabs, Home/First jump to ends,
 * Enter/Space selects.
 */
export function Tabs(props: TabsProps) {
  const rest = omit(props, 'value', 'onChange', 'class', 'children');

  const tabs: { value: string; element: HTMLButtonElement }[] = [];

  const registerTab = (value: string, element: HTMLButtonElement) => {
    tabs.push({ value, element });
    return () => {
      const idx = tabs.findIndex((t) => t.value === value);
      if (idx >= 0) tabs.splice(idx, 1);
    };
  };

  const focusNext = (direction: 1 | -1) => {
    if (tabs.length === 0) return;
    const currentIdx = tabs.findIndex((t) => t.value === props.value);
    let nextIdx = currentIdx + direction;
    if (nextIdx < 0) nextIdx = tabs.length - 1;
    if (nextIdx >= tabs.length) nextIdx = 0;
    const nextTab = tabs[nextIdx];
    if (nextTab) {
      nextTab.element.focus();
      props.onChange(nextTab.value);
    }
  };

  const focusFirst = () => {
    if (tabs.length === 0) return;
    const first = tabs[0];
    if (first) {
      first.element.focus();
      props.onChange(first.value);
    }
  };

  const focusLast = () => {
    if (tabs.length === 0) return;
    const last = tabs[tabs.length - 1];
    if (last) {
      last.element.focus();
      props.onChange(last.value);
    }
  };

  const contextValue: TabsContextValue = {
    value: () => props.value,
    select: (value: string) => props.onChange(value),
    registerTab,
    focusNext,
    focusFirst,
    focusLast,
  };

  return (
    <TabsContext value={contextValue}>
      <div class={['tabs', props.class]} {...rest}>
        {props.children}
      </div>
    </TabsContext>
  );
}

export interface TabListProps extends JSX.HTMLAttributes<HTMLDivElement> {}

/**
 * Container for tab buttons. Renders with role="tablist" for accessibility.
 */
export function TabList(props: TabListProps) {
  const rest = omit(props, 'class', 'children');
  return (
    <div role="tablist" class={['tab-list', props.class]} {...rest}>
      {props.children}
    </div>
  );
}

export interface TabProps extends Omit<JSX.HTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Unique tab value — passed to onChange when selected. */
  value: string;
}

/**
 * Individual tab button. Registers with parent, handles keyboard navigation
 * and selection, renders with full ARIA attributes.
 */
export function Tab(props: TabProps) {
  const rest = omit(props, 'value', 'class', 'children');
  const ctx = useTabsContext();
  let elementRef: HTMLButtonElement | undefined;

  createEffect(
    () => props.value,
    (value) => (elementRef ? ctx.registerTab(value, elementRef) : undefined),
  );

  const isSelected = createMemo(() => ctx.value() === props.value);

  const handleClick = () => ctx.select(props.value);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ctx.select(props.value);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      ctx.focusNext(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      ctx.focusNext(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      ctx.focusFirst();
    } else if (e.key === 'End') {
      e.preventDefault();
      ctx.focusLast();
    }
  };

  const tabId = () => `tab-${props.value}`;
  const panelId = () => `tabpanel-${props.value}`;

  return (
    <button
      ref={elementRef}
      type="button"
      role="tab"
      id={tabId()}
      aria-selected={isSelected() ? 'true' : 'false'}
      aria-controls={panelId()}
      tabindex={isSelected() ? 0 : -1}
      class={['tab', isSelected() && 'tab--selected', props.class]}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {props.children}
    </button>
  );
}

export interface TabPanelProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Tab value — must match a Tab's value for accessibility linkage. */
  value: string;
}

/**
 * Content panel for a tab. Only visible when its tab is selected. Renders
 * with role="tabpanel" and proper ARIA linkage to its tab.
 */
export function TabPanel(props: TabPanelProps) {
  const rest = omit(props, 'value', 'class', 'children');
  const ctx = useTabsContext();

  const isSelected = createMemo(() => ctx.value() === props.value);

  const tabId = () => `tab-${props.value}`;
  const panelId = () => `tabpanel-${props.value}`;

  return (
    <Show when={isSelected()}>
      <div
        role="tabpanel"
        id={panelId()}
        aria-labelledby={tabId()}
        class={['tab-panel', props.class]}
        {...rest}
      >
        {props.children}
      </div>
    </Show>
  );
}
