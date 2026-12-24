// Local stand-in for the parts of the Base44 SDK the storefront uses.
// Nothing here talks to a server: products come from a local file.

export function createOfflineClient({ loadCatalog }) {
  return {
    entities: {
      Product: { list: () => loadCatalog() },
      Waitlist: {
        create: async () => {
          throw new Error('Offline preview: sign-ups are not sent or saved.');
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
