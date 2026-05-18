const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');

const TEST_DIR = path.join(process.cwd(), 'test-mailbox');
if (!fs.existsSync(TEST_DIR)) fs.mkdirSync(TEST_DIR);

const testData = JSON.stringify([{ id: 'msg1', timestamp: new Date(), payload: "test payload that makes it a bit longer".repeat(100) }]);

async function readMailboxSync(taskId) {
  const mailboxPath = path.join(TEST_DIR, `mailbox_${taskId}.json`);
  fs.writeFileSync(mailboxPath, testData, 'utf-8');

  if (!fs.existsSync(mailboxPath)) return [];
  const content = fs.readFileSync(mailboxPath, 'utf-8');
  const messages = JSON.parse(content);
  fs.writeFileSync(mailboxPath, '[]', 'utf-8');
  return messages;
}

async function readMailboxAsync(taskId) {
  const mailboxPath = path.join(TEST_DIR, `mailbox_${taskId}.json`);
  await fs.promises.writeFile(mailboxPath, testData, 'utf-8');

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

async function measureConcurrency(fn, concurrentTasks) {
  return new Promise((resolve) => {
    let maxLag = 0;
    let sumLag = 0;
    let lagSamples = 0;
    let lastTick = performance.now();

    const interval = setInterval(() => {
      const now = performance.now();
      const lag = now - lastTick - 10;
      if (lag > maxLag) maxLag = lag;
      if (lag > 0) {
          sumLag += lag;
          lagSamples++;
      }
      lastTick = now;
    }, 10);

    const start = performance.now();

    const promises = Array.from({ length: concurrentTasks }, (_, i) => fn(i));

    Promise.all(promises).then(() => {
      clearInterval(interval);
      resolve({ duration: performance.now() - start, maxLag, avgLag: lagSamples > 0 ? sumLag / lagSamples : 0 });
    });
  });
}

async function main() {
  console.log("Warming up...");
  await measureConcurrency(readMailboxSync, 10);

  const tasks = 2000;
  console.log(`\nRunning Benchmark: Sync I/O (${tasks} concurrent tasks)`);
  const syncResult = await measureConcurrency(readMailboxSync, tasks);
  console.log(`Duration: ${syncResult.duration.toFixed(2)}ms`);
  console.log(`Max Event Loop Lag: ${syncResult.maxLag.toFixed(2)}ms`);
  console.log(`Avg Event Loop Lag: ${syncResult.avgLag.toFixed(2)}ms`);

  console.log(`\nRunning Benchmark: Async I/O (${tasks} concurrent tasks)`);
  const asyncResult = await measureConcurrency(readMailboxAsync, tasks);
  console.log(`Duration: ${asyncResult.duration.toFixed(2)}ms`);
  console.log(`Max Event Loop Lag: ${asyncResult.maxLag.toFixed(2)}ms`);
  console.log(`Avg Event Loop Lag: ${asyncResult.avgLag.toFixed(2)}ms`);
}

main().catch(console.error);
