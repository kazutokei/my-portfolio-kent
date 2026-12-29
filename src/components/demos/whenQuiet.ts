const waiting: (() => void)[] = [];
let scheduled = false;

function schedule() {
  if (scheduled || !waiting.length) return;
  scheduled = true;
  // Safari has no requestIdleCallback
  if ('requestIdleCallback' in window) window.requestIdleCallback(runNext);
  else setTimeout(runNext, 250);
}

function runNext() {
  scheduled = false;
  if (document.querySelector('[data-intro]')) {
    scheduled = true;
    setTimeout(runNext, 300);
    return;
  }
  waiting.shift()?.();
  schedule();
}

/** Runs jobs one at a time in quiet moments once the intro is over. Returns a cancel function. */
export function whenQuiet(job: () => void): () => void {
  waiting.push(job);
  schedule();
  return () => {
    const at = waiting.indexOf(job);
    if (at >= 0) waiting.splice(at, 1);
  };
}
