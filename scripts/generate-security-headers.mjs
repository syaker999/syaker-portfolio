import { createHash } from 'node:crypto';
import {
  readFileSync,
  writeFileSync,
  readdirSync,
} from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';

function findHtmlFiles(directory) {
  return readdirSync(directory, {
    withFileTypes: true,
  }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return findHtmlFiles(path);
    }

    return entry.name.endsWith('.html')
      ? [path]
      : [];
  });
}

const htmlFiles = findHtmlFiles(DIST);
const scriptHashes = new Set();

if (htmlFiles.length === 0) {
  throw new Error('No production HTML files found.');
}

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');

  const scripts = html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi
  );

  for (const [, attributes, content] of scripts) {
    // External scripts do not require inline hashes.
    if (/\bsrc\s*=/i.test(attributes)) {
      continue;
    }

    // JSON-LD is non-executable structured data.
    if (/type\s*=\s*["']application\/ld\+json["']/i.test(attributes)) {
      continue;
    }

    if (!content.trim()) {
      continue;
    }

    const hash = createHash('sha256')
      .update(content.replace(/\r\n?/g, '\n'), 'utf8')
      .digest('base64');

    scriptHashes.add(`'sha256-${hash}'`);
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' https://static.cloudflareinsights.com ${[...scriptHashes].join(' ')}`.trim(),
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "worker-src 'none'",
  "manifest-src 'self'",
].join('; ');

const headers = [
  '/*',
  `  Content-Security-Policy: ${csp}`,
  '  X-Content-Type-Options: nosniff',
  '  X-Frame-Options: DENY',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  '  X-XSS-Protection: 0',
  '',
].join('\n');

writeFileSync(join(DIST, '_headers'), headers);

console.log('\n[Security Headers]');
console.log(`HTML files inspected: ${htmlFiles.length}`);
console.log(`Inline script hashes: ${scriptHashes.size}`);
console.log('Generated: dist/_headers');
console.log('Security header generation complete.\n');
