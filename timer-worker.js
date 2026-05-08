let intervalId = null;

self.onmessage = (e) => {
  if (e.data === 'start') {
    if (intervalId) return;
    intervalId = setInterval(() => {
      self.postMessage('tick');
    }, 1000);
  } else if (e.data === 'stop') {
    clearInterval(intervalId);
    intervalId = null;
  }
};
