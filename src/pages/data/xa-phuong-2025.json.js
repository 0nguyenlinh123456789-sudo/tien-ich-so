// Served as a static file and fetched by the address tool only when the visitor starts typing.
import ADMIN from '../../data/admin-units-2025.json';

export function GET() {
  return new Response(JSON.stringify(ADMIN), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
