import { donateQrFiles } from '../../lib/monetize.js';

export function getStaticPaths() {
  return donateQrFiles().map(({ name, svg }) => ({ params: { name }, props: { svg } }));
}

export function GET({ props }) {
  return new Response(props.svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
