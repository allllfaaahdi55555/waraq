import type { APIRoute } from 'astro';
import { catalogueExport } from '../../lib/catalogue-export';

export const GET: APIRoute = async () => new Response(
  JSON.stringify(await catalogueExport(), null, 2) + '\n',
  { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
);
