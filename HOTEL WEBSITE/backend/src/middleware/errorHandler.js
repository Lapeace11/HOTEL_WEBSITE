import HttpError from '../utils/httpError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ message: 'Route not found.' });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    res.status(400).json({ message: 'The request contains invalid data.' });
    return;
  }

  if (error.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'Request body must contain valid JSON.' });
    return;
  }
  if (error.type === 'entity.too.large') {
    res.status(413).json({ message: 'Request body is too large.' });
    return;
  }

  if (error.code === 11000) {
    res.status(409).json({ message: 'A record with that value already exists.' });
    return;
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error(error);
  }
  res.status(status).json({
    message: status >= 500 && !(error instanceof HttpError)
      ? 'An unexpected server error occurred.'
      : error.message,
  });
}
