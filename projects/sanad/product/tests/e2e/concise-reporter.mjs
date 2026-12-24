export default class ConciseReporter {
  constructor() {
    this.failures = new Map();
  }

  printsToStdio() {
    return false;
  }

  onTestEnd(test, result) {
    const key = test.titlePath().join(' > ');
    if (result.status === 'failed') {
      const message = (result.error?.message ?? 'failed').slice(0, 3000);
      this.failures.set(key, message);
    } else if (result.status === 'passed') {
      this.failures.delete(key);
    }
  }

  onEnd() {
    const entries = Array.from(this.failures.entries());
    if (entries.length === 0) return;
    console.log('\n===== CONCISE FAILURES =====');
    for (const [name, message] of entries) {
      console.log(`\n### ${name}\n${message}`);
    }
    console.log('\n===== END CONCISE FAILURES =====\n');
  }
}
