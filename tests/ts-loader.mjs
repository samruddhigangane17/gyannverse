import { register } from 'node:module';

register(
  'data:text/javascript,' +
    encodeURIComponent(`
      import { accessSync } from 'node:fs';
      import { fileURLToPath, pathToFileURL } from 'node:url';
      import path from 'node:path';

      const rootDir = process.cwd();

      export async function resolve(specifier, context, nextResolve) {
        if (specifier.startsWith('@/')) {
          const target = path.join(rootDir, specifier.slice(2));
          for (const candidate of [target, target + '.ts', target + '.tsx']) {
            try {
              accessSync(candidate);
              return nextResolve(pathToFileURL(candidate).href, context);
            } catch {}
          }
        }
        if (
          (specifier.startsWith('./') || specifier.startsWith('../')) &&
          !specifier.endsWith('.ts') &&
          !specifier.endsWith('.tsx') &&
          !specifier.endsWith('.js') &&
          !specifier.endsWith('.mjs') &&
          context.parentURL
        ) {
          const parentDir = path.dirname(fileURLToPath(context.parentURL));
          const target = path.resolve(parentDir, specifier);
          for (const candidate of [target + '.ts', target + '.tsx']) {
            try {
              accessSync(candidate);
              return nextResolve(pathToFileURL(candidate).href, context);
            } catch {}
          }
        }
        return nextResolve(specifier, context);
      }
    `),
  import.meta.url
);
