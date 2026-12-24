import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';
import { isOffline } from '@/lib/offline';
import { createOfflineClient } from './offlineClient';

const { appId, serverUrl, token, functionsVersion } = appParams;

async function loadLocalCatalog() {
  const response = await fetch('/offline-catalog/catalog.json');
  const isJson = response.headers.get('content-type')?.includes('json');
  if (!response.ok || !isJson) {
    throw new Error('No local catalog. Run: npm run catalog:import');
  }
  return response.json();
}

//Create a client with authentication required
// The offline stand-in implements only the storefront's subset of the SDK.
export const base44 = isOffline
  ? /** @type {ReturnType<typeof createClient>} */ (/** @type {unknown} */ (
      createOfflineClient({ storage: window.localStorage, loadCatalog: loadLocalCatalog })))
  : createClient({
      appId,
      serverUrl,
      token,
      functionsVersion,
      requiresAuth: false
    });
