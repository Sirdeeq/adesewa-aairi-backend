const express = require('express');
const multer = require('multer');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const adminOrigin = require('../../middleware/adminOrigin');
const contentAdminController = require('../../controllers/admin/contentAdminController');
const mediaAdminController = require('../../controllers/admin/mediaAdminController');
const env = require('../../setup/env');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.cms.maxUploadBytes, files: 1 },
});

const router = express.Router();
router.use(adminOrigin);
router.use(authenticate);

router.get('/overview', authorize('content.read'), contentAdminController.overview);
router.get('/categories', authorize('content.read'), mediaAdminController.categories);
router.post('/categories', authorize('categories.manage'), mediaAdminController.createCategory);
router.get('/tags', authorize('content.read'), mediaAdminController.tags);
router.post('/tags', authorize('tags.manage'), mediaAdminController.createTag);

router.get('/media', authorize('media.read'), mediaAdminController.list);
router.post('/media/upload', authorize('media.upload'), upload.single('file'), mediaAdminController.upload);
router.patch('/media/:id', authorize('media.edit'), mediaAdminController.update);
router.delete('/media/:id', authorize('media.delete'), mediaAdminController.remove);

router.get('/', authorize('content.read'), contentAdminController.list);
router.post('/', authorize('content.create'), contentAdminController.create);
router.get('/:id', authorize('content.read'), contentAdminController.getOne);
router.patch('/:id', contentAdminController.update);
router.post('/:id/publish', authorize('content.publish'), contentAdminController.publish);
router.post('/:id/unpublish', authorize('content.unpublish'), contentAdminController.unpublish);
router.post('/:id/schedule', authorize('content.schedule'), contentAdminController.schedule);
router.post('/:id/submit-review', contentAdminController.submitReview);
router.post('/:id/archive', authorize('content.archive'), contentAdminController.archive);
router.post('/:id/duplicate', authorize('content.create'), contentAdminController.duplicate);
router.delete('/:id', authorize('content.delete'), contentAdminController.trash);
router.post('/:id/restore', authorize('content.restore'), contentAdminController.restore);
router.delete('/:id/permanent', authorize('content.permanent_delete'), contentAdminController.permanent);
router.post('/:id/preview', authorize('content.read'), contentAdminController.preview);
router.get('/:id/revisions', authorize('content.revisions.read'), contentAdminController.revisions);
router.post('/:id/revisions/:revisionId/restore', authorize('content.revisions.restore'), contentAdminController.restoreRevision);

module.exports = router;
