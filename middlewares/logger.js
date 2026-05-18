const logger = (req, res, next) => {
  console.log("[$[new Date().toISOString()}] ${req.originalUrl]");
  next();
};

module.exports = logger;
