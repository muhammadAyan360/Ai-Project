// ── Request logger middleware ────────────────────────────────────────────────
// Lightweight dev logger. In production, swap this out for morgan or pino.

const requestLogger = (req, _res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  }
  next();
};

export default requestLogger;
