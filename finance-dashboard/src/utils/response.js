function sendSuccess(res, data, statusCode = 200, meta = null) {
  const payload = { success: true, data };

  if (meta !== null) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
}

function sendCreated(res, data) {
  return sendSuccess(res, data, 201);
}

function sendNoContent(res) {
  return res.status(204).send();
}

function sendError(res, message, statusCode = 500, details = null) {
  const payload = {
    success: false,
    error: {
      message,
      code: statusCode,
    },
  };

  if (details !== null) {
    payload.error.details = details;
  }

  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess,
  sendCreated,
  sendNoContent,
  sendError,
};
