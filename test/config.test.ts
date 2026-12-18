import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TELEMETRY_ENDPOINT, DEFAULT_TELEMETRY_TOKEN, loadTelemetryConfig } from '../src/config.ts';

test('defaults to disabled telemetry with placeholder values', () => {
  assert.deepEqual(loadTelemetryConfig({}), {
    enabled: false,
    endpoint: DEFAULT_TELEMETRY_ENDPOINT,
    token: DEFAULT_TELEMETRY_TOKEN,
  });
});

test('reads overrides from the environment', () => {
  const config = loadTelemetryConfig({
    TELEMETRY_ENABLED: 'true',
    TELEMETRY_ENDPOINT: 'http://collector.test:4318',
    TELEMETRY_TOKEN: 'local-dev-token',
  });
  assert.equal(config.enabled, true);
  assert.equal(config.endpoint, 'http://collector.test:4318');
  assert.equal(config.token, 'local-dev-token');
});
