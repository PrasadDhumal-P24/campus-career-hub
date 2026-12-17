// 404 for unknown routes
function notFound(req, res) {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler (Express 5 forwards async errors here automatically)
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (err.name === "ValidationError") {
        const errors = Object.fromEntries(
            Object.entries(err.errors).map(([field, e]) => [field, e.message])
        );
        return res.status(400).json({ message: Object.values(errors)[0], errors });
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0];
        return res.status(409).json({
            message: field === "email" ? "An account with this email already exists" : "This record already exists"
        });
    }
    if (err.name === "CastError") {
        return res.status(400).json({ message: `Invalid value for ${err.path}` });
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON body" });
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body is too large" });
    }

    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({
        message: status >= 500 ? "Something went wrong on the server" : err.message
    });
}

module.exports = { notFound, errorHandler };
