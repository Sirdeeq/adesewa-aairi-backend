const express = require('express');
const { formRateLimiter } = require('../middleware/rateLimiter');
const contentController = require('../controllers/contentController');

const router = express.Router();

router.get('/media', formRateLimiter, contentController.list);
router.get('/media/featured', contentController.featured);
router.get('/media/latest', contentController.latest);
router.get('/media/categories', contentController.categories);
router.get('/blog', formRateLimiter, (req, res, next) => {
  req.query.type = 'article';
  return contentController.list(req, res, next);
});
router.get('/preview/:token', contentController.preview);
router.get('/cms-assets/:id', contentController.asset);
router.get('/sitemap/media.xml', contentController.sitemap);
router.post('/internal/jobs/publish-scheduled', contentController.runScheduled);
router.get('/media/:slug', contentController.bySlug);
router.get('/blog/:slug', contentController.bySlug);

module.exports = router;
