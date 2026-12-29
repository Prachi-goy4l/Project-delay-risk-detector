function notFoundHandler(req, res) {
  res.status(404).json({});
}

module.exports = notFoundHandler;
