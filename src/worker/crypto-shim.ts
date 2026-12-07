/**
 * Browser/Workers stand-in for the Node "crypto" module that bcryptjs imports
 * as an optional fallback. bcryptjs uses Web Crypto first, so this is only here
 * to satisfy the bundler without pulling Node built-ins into the Worker.
 */
export function randomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length));
}

export default { randomBytes };
