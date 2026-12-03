import type { APIRoute } from 'astro';
import { catalogueExport, catalogueCsv } from '../../lib/catalogue-export';

export const GET: APIRoute = async () => {
  const { records } = await catalogueExport();
  return new Response(catalogueCsv(records), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
