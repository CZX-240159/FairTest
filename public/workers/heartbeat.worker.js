/**
 * FairTest Web Worker: Resilient Heartbeat & Precision Timer
 * Bypasses background tab throttling in modern browsers.
 */

let timerId = null;
let lastTickTime = Date.now();

self.onmessage = function (e) {
  const { action, interval = 1000, attemptId } = e.data;

  if (action === 'START') {
    if (timerId) clearInterval(timerId);
    lastTickTime = Date.now();

    timerId = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickTime;
      lastTickTime = now;

      self.postMessage({
        type: 'HEARTBEAT_TICK',
        timestamp: now,
        delta: delta,
        attemptId: attemptId,
      });
    }, interval);

    self.postMessage({ type: 'STATUS', status: 'RUNNING' });
  } else if (action === 'STOP') {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    self.postMessage({ type: 'STATUS', status: 'STOPPED' });
  }
};
