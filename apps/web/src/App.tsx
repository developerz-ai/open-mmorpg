import { createRouter, type RouteDefinition } from '@solidjs/router';
import type { JSX } from '@solidjs/web';
import { lazy } from 'solid-js';
import { AppLayout } from './components/AppLayout.tsx';
import { isEnabled } from './lib/features.ts';
import { Home } from './routes/Home.tsx';
import { NotFound } from './routes/NotFound.tsx';

// Surface routes are lazy chunks — the armory bundle never ships to a visitor
// reading the landing page. → docs/specs/web-client/app-shell (code-splitting)
const Register = lazy(() => import('./routes/Register.tsx'));
const Login = lazy(() => import('./routes/Login.tsx'));
const Account = lazy(() => import('./routes/Account.tsx'));
const Downloads = lazy(() => import('./routes/Downloads.tsx'));
const Armory = lazy(() => import('./routes/Armory.tsx'));
const CharacterPage = lazy(() => import('./routes/CharacterPage.tsx'));
const GuildPage = lazy(() => import('./routes/GuildPage.tsx'));
const AuctionHouse = lazy(() => import('./routes/AuctionHouse.tsx'));
const CashShop = lazy(() => import('./routes/CashShop.tsx'));
const WorldFeed = lazy(() => import('./routes/WorldFeed.tsx'));

/** Routes for an optional surface — none when the operator has it switched off. */
function when(flag: Parameters<typeof isEnabled>[0], routes: RouteDefinition[]): RouteDefinition[] {
  return isEnabled(flag) ? routes : [];
}

/**
 * The SPA router. Shared chrome lives in `AppLayout`; each route is thin
 * (parse → hook → render). Optional surfaces are gated by operator feature
 * flags — a disabled surface has no route, mirroring the off endpoint.
 */
const Router = createRouter({
  routes: [
    { path: '/', component: Home },
    { path: '/login', component: Login },
    ...when('registrationOpen', [{ path: '/register', component: Register }]),
    { path: '/downloads', component: Downloads },
    { path: '/account', component: Account },
    ...when('armoryPublic', [
      { path: '/armory', component: Armory },
      { path: '/armory/character/:name', component: CharacterPage },
      { path: '/armory/guild/:name', component: GuildPage },
    ]),
    ...when('auctionHouse', [{ path: '/auction', component: AuctionHouse }]),
    ...when('cashShop', [{ path: '/shop', component: CashShop }]),
    ...when('worldFeed', [{ path: '/feed', component: WorldFeed }]),
    { path: '*404', component: NotFound },
  ],
});

export function App(): JSX.Element {
  return <Router>{(props) => <AppLayout>{props.children}</AppLayout>}</Router>;
}
