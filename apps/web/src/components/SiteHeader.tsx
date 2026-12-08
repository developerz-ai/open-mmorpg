import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';
import { config } from '../config.ts';
import { isEnabled } from '../lib/features.ts';
import { t } from '../lib/i18n.ts';

/**
 * Brand header + primary nav. The realm name/logo resolve once here from
 * operator config and flow down; no page hard-codes a realm name. Nav entries
 * are gated by feature flags — a disabled surface isn't offered.
 */
export function SiteHeader(): JSX.Element {
  return (
    <header class="site-header">
      <a class="brand" href="/" aria-label={config.brand.realmName}>
        <Show
          when={config.brand.logoUrl}
          fallback={<span class="brand__name">{config.brand.realmName}</span>}
        >
          {(url) => <img class="brand__logo" src={url()} alt={config.brand.realmName} />}
        </Show>
      </a>
      <nav class="site-nav" aria-label={t('nav.home')}>
        <a href="/">{t('nav.home')}</a>
        <a href="/downloads">{t('nav.downloads')}</a>
        <Show when={isEnabled('armoryPublic')}>
          <a href="/armory">{t('nav.armory')}</a>
        </Show>
        <Show when={isEnabled('auctionHouse')}>
          <a href="/auction">{t('nav.auction')}</a>
        </Show>
        <Show when={isEnabled('cashShop')}>
          <a href="/shop">{t('nav.cashShop')}</a>
        </Show>
        <Show when={isEnabled('worldFeed')}>
          <a href="/feed">{t('nav.feed')}</a>
        </Show>
      </nav>
    </header>
  );
}
