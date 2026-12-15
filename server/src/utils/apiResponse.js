export function sendSuccess(res, data, options = {}) {
  const statusCode = options.statusCode ?? 200;
  const body = {
    success: true,
    ...(options.message ? { message: options.message } : {}),
    data,
    ...(options.meta ? { meta: options.meta } : {}),
  };
  return res.status(statusCode).json(body);
}
