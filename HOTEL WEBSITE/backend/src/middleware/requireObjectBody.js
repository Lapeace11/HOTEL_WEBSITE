import HttpError from '../utils/httpError.js';

export default function requireObjectBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    next(new HttpError(400, 'Request body must be a JSON object.'));
    return;
  }
  next();
}
