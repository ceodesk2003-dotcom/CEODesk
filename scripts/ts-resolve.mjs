// Lets Node's own test runner load the app's TypeScript as written: relative
// imports without an extension ("../dates") resolve to their .ts/.tsx file.
// Node strips the types itself. Used by `npm run test:search`.
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (!specifier.startsWith('.')) throw error;
      for (const ending of ['.ts', '.tsx', '/index.ts']) {
        try {
          return nextResolve(specifier + ending, context);
        } catch {
          // try the next ending
        }
      }
      throw error;
    }
  },
});
