// Local stand-in for the parts of the Base44 SDK the storefront uses.
// Nothing here talks to a server: products come from a local file and the
// cart lives in this browser's storage.
const CART_KEY = 'tipsy_offline_cart';

export function createOfflineClient({ storage, loadCatalog }) {
  const read = () => JSON.parse(storage.getItem(CART_KEY) || '[]');
  const write = (items) => storage.setItem(CART_KEY, JSON.stringify(items));
  const matches = (item, query) => Object.entries(query).every(([k, v]) => item[k] === v);

  return {
    entities: {
      Product: { list: () => loadCatalog() },
      CartItem: {
        filter: async (query) => read().filter((item) => matches(item, query)),
        create: async (data) => {
          const item = { ...data, id: crypto.randomUUID() };
          write([...read(), item]);
          return item;
        },
        update: async (id, data) => {
          write(read().map((item) => (item.id === id ? { ...item, ...data } : item)));
        },
        delete: async (id) => {
          write(read().filter((item) => item.id !== id));
        },
      },
      ContactMessage: {
        create: async () => {
          throw new Error('Offline preview: messages are not sent or saved.');
        },
      },
    },
    auth: {
      me: async () => {
        throw new Error('Offline preview: no sign-in.');
      },
    },
    appLogs: { logUserInApp: async () => {} },
  };
}
