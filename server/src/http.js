class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Supabase returns errors instead of throwing them. */
function unwrap({ data, error, count }) {
  if (error) throw new Error(error.message);
  return count === undefined || count === null ? data : { data, count };
}

function page(value, fallback, max) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < 0) return fallback;
  return Math.min(number, max);
}

module.exports = { HttpError, unwrap, page };
