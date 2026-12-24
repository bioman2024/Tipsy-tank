import { createClientFromRequest } from 'npm:@base44/sdk';
import { handleWebhook } from './webhook.js';

Deno.serve((req) =>
  handleWebhook(req, {
    env: (name: string) => Deno.env.get(name),
    base44: createClientFromRequest(req),
    fetch,
  }));
