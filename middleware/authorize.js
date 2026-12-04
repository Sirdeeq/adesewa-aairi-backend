const { sendError } = require('../utils/response');

function authorize(...requiredPermissions) {
  return (req, res, next) => {
    const permissions = req.admin?.permissions || [];
    const allowed = requiredPermissions.every((permission) => permissions.includes(permission));
    if (!allowed) {
      return sendError(res, 403, 'FORBIDDEN', 'You do not have permission to perform this action.');
    }
    return next();
  };
}

module.exports = authorize;
