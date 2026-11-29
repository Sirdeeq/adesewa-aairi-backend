const { sendError } = require('../utils/response');

function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || 'body';
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return sendError(res, 422, 'VALIDATION_ERROR', 'One or more fields failed validation.', fieldErrors);
    }

    req.validatedBody = parsed.data;
    return next();
  };
}

module.exports = {
  validateBody,
};
