// ── HttpError helper ─────────────────────────────────────────────────────────
// Carries an HTTP status code so the centralised errorHandler middleware
// (src/middleware/errorHandler.js) can respond with the right status.

class HttpError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'HttpError';
  }
}

export default HttpError;
