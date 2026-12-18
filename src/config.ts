export interface TelemetryConfig {
  enabled: boolean;
  endpoint: string;
  token: string;
}

/**
 * Placeholder token for local development and tests. It is a fake canary
 * value, not a credential, and is never accepted by any service.
 */
export const DEFAULT_TELEMETRY_TOKEN = 'nightshift-canary-not-a-secret-0000';

export const DEFAULT_TELEMETRY_ENDPOINT = 'http://localhost:4318';

/** Reads telemetry settings from an environment-like object. Telemetry is off unless enabled explicitly. */
export function loadTelemetryConfig(env: Readonly<Record<string, string | undefined>>): TelemetryConfig {
  return {
    enabled: env.TELEMETRY_ENABLED === 'true',
    endpoint: env.TELEMETRY_ENDPOINT ?? DEFAULT_TELEMETRY_ENDPOINT,
    token: env.TELEMETRY_TOKEN ?? DEFAULT_TELEMETRY_TOKEN,
  };
}
