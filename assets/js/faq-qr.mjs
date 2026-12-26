import {toQR} from './vendor/toqr-0.1.1.mjs';

export function qrImage(url) {
  const bits = toQR(url, 0); // M
  const n = Math.sqrt(bits.length);
  const size = n + 8; // four-module quiet zone
  let path = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (bits[y*n+x]) path += 'M' + (x+4) + ' ' + (y+4) + 'h1v1h-1z';
    }
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges">' +
    '<rect width="100%" height="100%" fill="white"/><path fill="#291712" d="'+path+'"/></svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
