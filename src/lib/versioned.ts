import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

/** Address of a file in /public with ?v=<hash of the file>. Browsers keep these files,
 *  so the address has to change whenever the file does. Build time only. */
export const versioned = (path: string): string =>
  `${path}?v=${createHash('sha256').update(readFileSync(`public${path}`)).digest('hex').slice(0, 8)}`;
