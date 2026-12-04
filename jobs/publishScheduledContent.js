const contentService = require('../services/content/contentService');

let timer = null;

function startScheduledPublisher() {
  if (timer) return;
  const tick = async () => {
    try {
      const result = await contentService.publishDue();
      if (result.publishedCount) {
        console.log(`CMS scheduled publisher: released ${result.publishedCount} item(s).`);
      }
    } catch (err) {
      console.error('CMS scheduled publisher failed:', err.message);
    }
  };
  tick();
  timer = setInterval(tick, 60 * 1000);
  if (typeof timer.unref === 'function') timer.unref();
}

function stopScheduledPublisher() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = {
  startScheduledPublisher,
  stopScheduledPublisher,
};
