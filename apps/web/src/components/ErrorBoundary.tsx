import { Alert, Button, Card } from '@omm/ui';
import type { JSX } from '@solidjs/web';
import type { ParentProps } from 'solid-js';
import { Errored, untrack } from 'solid-js';
import { t } from '../lib/i18n.ts';

export interface ErrorBoundaryProps extends ParentProps {
  /** Fallback UI component when an error occurs. */
  fallback?: (error: Error, retry: () => void) => JSX.Element;
  /** Error handler callback. */
  onError?: (error: Error) => void;
}

/**
 * Default error fallback with retry button.
 */
function DefaultFallback(props: { error: Error; retry: () => void }): JSX.Element {
  return (
    <Card title={t('error.title')}>
      <Alert tone="error">{t('error.message', { message: props.error.message })}</Alert>
      <div class="error-actions">
        <Button variant="primary" onClick={props.retry}>
          {t('error.retry')}
        </Button>
        <Button variant="ghost" onClick={() => window.location.reload()}>
          {t('error.refresh')}
        </Button>
      </div>
    </Card>
  );
}

/**
 * Error boundary — catches Solid errors in child tree and displays fallback.
 * Wrap routes or major features to prevent full-page crashes.
 */
export function ErrorBoundary(props: ErrorBoundaryProps): JSX.Element {
  return (
    <Errored
      fallback={(err, reset) => {
        // Solid 2 hands the fallback an accessor and an untyped error.
        const error = (): Error => {
          const thrown = err();
          return thrown instanceof Error ? thrown : new Error(String(thrown));
        };
        props.onError?.(untrack(error));
        const retry = (): void => {
          reset();
        };
        return (
          untrack(() => props.fallback?.(error(), retry)) || (
            <DefaultFallback error={error()} retry={retry} />
          )
        );
      }}
    >
      {props.children}
    </Errored>
  );
}
