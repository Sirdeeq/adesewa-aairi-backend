const contentService = require('../../services/content/contentService');
const { sendSuccess, sendError } = require('../../utils/response');
const { slugify } = require('../../services/content/sanitizationService');

async function list(req, res, next) {
  try {
    const data = await contentService.listMedia({
      search: req.query.search,
      mime: req.query.mime,
      page: req.query.page,
      pageSize: req.query.pageSize,
    });
    return sendSuccess(res, 200, data);
  } catch (err) {
    return next(err);
  }
}

async function upload(req, res, next) {
  try {
    if (!req.file) return sendError(res, 422, 'VALIDATION_ERROR', 'A file is required.');
    const item = await contentService.uploadMedia(req.admin, req.file, {
      altText: req.body.altText,
      caption: req.body.caption,
      credit: req.body.credit,
      visibility: req.body.visibility,
    });
    return sendSuccess(res, 201, { item });
  } catch (err) {
    if (err.statusCode) return sendError(res, err.statusCode, err.code, err.message);
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    await contentService.updateMedia(Number(req.params.id), {
      altText: req.body.altText,
      caption: req.body.caption,
      credit: req.body.credit,
      visibility: req.body.visibility,
    });
    return sendSuccess(res, 200, { item: await contentService.getMedia(Number(req.params.id)) });
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    return sendSuccess(res, 200, await contentService.deleteMedia(req.admin, Number(req.params.id)));
  } catch (err) {
    if (err.statusCode) return sendError(res, err.statusCode, err.code, err.message);
    return next(err);
  }
}

async function categories(req, res, next) {
  try {
    return sendSuccess(res, 200, { items: await contentService.listCategories() });
  } catch (err) {
    return next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    if (name.length < 2) return sendError(res, 422, 'VALIDATION_ERROR', 'Category name is required.');
    const id = await contentService.createCategory({ name, slug: slugify(req.body.slug || name), description: req.body.description });
    return sendSuccess(res, 201, { id });
  } catch (err) {
    return next(err);
  }
}

async function tags(req, res, next) {
  try {
    return sendSuccess(res, 200, { items: await contentService.listTags() });
  } catch (err) {
    return next(err);
  }
}

async function createTag(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    if (name.length < 2) return sendError(res, 422, 'VALIDATION_ERROR', 'Tag name is required.');
    const id = await contentService.createTag({ name, slug: slugify(name) });
    return sendSuccess(res, 201, { id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  upload,
  update,
  remove,
  categories,
  createCategory,
  tags,
  createTag,
};
