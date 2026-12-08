import { Alert, Button, Card, TextField } from '@omm/ui';
import type { JSX } from '@solidjs/web';
import { createSignal, Show } from 'solid-js';
import { authMessageKey } from '../lib/auth.ts';
import { t } from '../lib/i18n.ts';
import { useChangePassword } from '../queries/useAuth.ts';

export function PasswordSettingsForm(): JSX.Element {
  const password = useChangePassword();

  const [currentPassword, setCurrentPassword] = createSignal('');
  const [newPassword, setNewPassword] = createSignal('');
  const [confirmPassword, setConfirmPassword] = createSignal('');
  const [mismatch, setMismatch] = createSignal(false);
  const [passwordChanged, setPasswordChanged] = createSignal(false);

  const submitPassword = (e: Event): void => {
    e.preventDefault();
    setPasswordChanged(false);
    if (newPassword() !== confirmPassword()) {
      setMismatch(true);
      return;
    }
    setMismatch(false);
    // A failure is rendered from `password.isError`.
    void password.mutate({ currentPassword: currentPassword(), newPassword: newPassword() }).then(
      () => {
        setPasswordChanged(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      },
      () => undefined,
    );
  };

  return (
    <Card title={t('auth.account.settings.passwordHeading')} class="stack">
      <form class="auth-form" onSubmit={submitPassword}>
        <Show when={password.isError}>
          <Alert tone="error">{t(authMessageKey(password.error))}</Alert>
        </Show>
        <Show when={mismatch()}>
          <Alert tone="error">{t('auth.error.password_mismatch')}</Alert>
        </Show>
        <Show when={passwordChanged()}>
          <Alert tone="success">{t('auth.account.settings.passwordChanged')}</Alert>
        </Show>
        <TextField
          id="settings-current-password"
          type="password"
          autocomplete="current-password"
          required
          label={t('auth.account.settings.currentPassword')}
          value={currentPassword()}
          onInput={(e) => {
            setCurrentPassword(e.currentTarget.value);
            setPasswordChanged(false);
            setMismatch(false);
          }}
        />
        <TextField
          id="settings-new-password"
          type="password"
          autocomplete="new-password"
          required
          minlength={8}
          label={t('auth.account.settings.newPassword')}
          value={newPassword()}
          onInput={(e) => {
            setNewPassword(e.currentTarget.value);
            setPasswordChanged(false);
            setMismatch(false);
          }}
        />
        <TextField
          id="settings-confirm-password"
          type="password"
          autocomplete="new-password"
          required
          minlength={8}
          label={t('auth.account.settings.confirmPassword')}
          value={confirmPassword()}
          onInput={(e) => {
            setConfirmPassword(e.currentTarget.value);
            setPasswordChanged(false);
            setMismatch(false);
          }}
        />
        <Button type="submit" variant="primary" disabled={password.isPending}>
          {t('auth.account.settings.changePassword')}
        </Button>
      </form>
    </Card>
  );
}
