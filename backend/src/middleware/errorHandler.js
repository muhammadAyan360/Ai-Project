// ── Error-handling middleware ────────────────────────────────────────────────
// Must be registered LAST in app.js (after all routes) so Express identifies
// it as an error handler (4 params: err, req, res, next).

const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode ?? 500;
  let message    = err.message || 'Internal Server Error';

  // ── Mongoose: field validation failed ──────────────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    // Collect all field messages into one readable string
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('. ');
  }

  // ── Mongoose: duplicate unique key (e.g. email already exists) ─────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'field';
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} is already registered`;
  }

  // ── Mongoose: invalid ObjectId cast ────────────────────────────────────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field: ${err.path}`;
  }

  // ── JWT errors ─────────────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError')  { statusCode = 401; message = 'Invalid token'; }
  if (err.name === 'TokenExpiredError')  { statusCode = 401; message = 'Token has expired'; }

  // Log the stack trace in development only
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[ERROR] ${statusCode} — ${message}`);
    if (err.stack) console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

export default errorHandler;
