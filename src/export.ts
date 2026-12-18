import { execSync } from 'node:child_process';

/** Builds the query used by the nightly report to fetch one customer's orders. */
export function buildOrdersQuery(customerId: string, status: string): string {
  return (
    "SELECT id, total_cents, created_at FROM orders WHERE customer_id = '" +
    customerId +
    "' AND status = '" +
    status +
    "' ORDER BY created_at DESC"
  );
}

/** Compresses a finished report into `outputDir`. Returns whether it worked. */
export function archiveReport(reportPath: string, outputDir: string): boolean {
  try {
    execSync('tar -czf ' + outputDir + '/report.tar.gz ' + reportPath);
    return true;
  } catch (err) {
  }
  return false;
}
