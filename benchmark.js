const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');

const TEST_DIR = path.join(process.cwd(), 'test-mailbox');
if (!fs.existsSync(TEST_DIR)) fs.mkdirSync(TEST_DIR);

const mailboxPath = path.join(TEST_DIR, 'mailbox.json');
const testData = JSON.stringify([{ id: 'msg1', timestamp: new Date(), payload: "test payload that makes it a bit longer".repeat(100) }]);

async function readMailboxSync() {
  if (!fs.existsSync(mailboxPath)) return [];
  const content = fs.readFileSync(mailboxPath, 'utf-8');
  const messages = JSON.parse(content);
  fs.writeFileSync(mailboxPath, '[]', 'utf-8');
  return messages;
}

async function readMailboxAsync() {
  try {
    const content = await fs.promises.readFile(mailboxPath, 'utf-8');
    const messages = JSON.parse(content);
    await fs.promises.writeFile(mailboxPath, '[]', 'utf-8');
    return messages;
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function measureEventLoopLag(fn, durationMs) {
  return new Promise(async (resolve) => {
    let maxLag = 0;
    let lastTick = performance.now();

    const interval = setInterval(() => {
      const now = performance.now();
      const lag = now - lastTick - 10; // expected 10ms
      if (lag > maxLag) maxLag = lag;
      lastTick = now;
    }, 10);

    const start = performance.now();
    let ops = 0;
    while (performance.now() - start < durationMs) {
      fs.writeFileSync(mailboxPath, testData, 'utf-8'); // setup
      await fn();
      ops++;
    }

    clearInterval(interval);
    resolve({ ops, maxLag });
  });
}

async function main() {
  console.log("Warming up...");
  await measureEventLoopLag(readMailboxSync, 1000);

  console.log("\nRunning Benchmark: Sync I/O");
  const syncResult = await measureEventLoopLag(readMailboxSync, 3000);
  console.log(`Operations: ${syncResult.ops}`);
  console.log(`Max Event Loop Lag: ${syncResult.maxLag.toFixed(2)}ms`);

  console.log("\nRunning Benchmark: Async I/O");
  const asyncResult = await measureEventLoopLag(readMailboxAsync, 3000);
  console.log(`Operations: ${asyncResult.ops}`);
  console.log(`Max Event Loop Lag: ${asyncResult.maxLag.toFixed(2)}ms`);
}

main().catch(console.error);
