import React from 'react';

function isTransientChunkError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('Loading chunk') ||
    message.includes('Load failed') ||
    message.includes('ChunkLoadError')
  );
}

/**
 * Resilient React.lazy wrapper that retries transient dynamic import failures
 * (e.g. dev server restart, Vite dep re-optimization, or momentary network blips)
 * before bubbling an error to the nearest ErrorBoundary.
 */
export function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  maxRetries = 3
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await importer();
      } catch (err) {
        lastError = err;
        if (!isTransientChunkError(err) || attempt === maxRetries) {
          throw err;
        }
        const delayMs = 350 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
    throw lastError;
  });
}
