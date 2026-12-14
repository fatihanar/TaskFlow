// Her API isteği için yöntem, adres ve zaman damgası kaydedilir.
export function logger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
}
