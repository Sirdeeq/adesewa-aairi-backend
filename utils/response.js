function sendSuccess(res, statusCode, data) {
  return res.status(statusCode).json({
    success: true,
    data,
    requestId: res.locals.requestId,
  });
}

function sendError(res, statusCode, code, message, fieldErrors) {
  const errorPayload = { code, message };
  if (fieldErrors && Object.keys(fieldErrors).length > 0) {
    errorPayload.fieldErrors = fieldErrors;
  }

  return res.status(statusCode).json({
    success: false,
    error: errorPayload,
    requestId: res.locals.requestId,
  });
}

module.exports = {
  sendSuccess,
  sendError,
};
