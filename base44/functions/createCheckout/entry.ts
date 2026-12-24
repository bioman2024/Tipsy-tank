import { createClientFromRequest } from 'npm:@base44/sdk';
import { handleCheckout } from './checkout.js';

Deno.serve((req) =>
  handleCheckout(req, {
    env: (name: string) => Deno.env.get(name),
    base44: createClientFromRequest(req),
    fetch,
  }));
