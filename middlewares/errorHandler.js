// errorHandler.js
// Custom Error Class for Custom Errors
class CustomError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        Error.captureStackTrace(this, this.constructor);
    }
}

// Centralized Error Handling Middleware
const errorHandler = (err, req, res, next) => {
    console.error("Error:", err);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Handle specific MongoDB Errors
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors).map(val => val.message).join(", ");
    } else if (err.code === 11000) {
        statusCode = 400;
        message = "Duplicate field value entered";
    } else if (err.name === "CastError") {
        statusCode = 404;
        message = `Resource not found: ${err.value}`;
    }

    res.status(statusCode).json({
        success: false,
        error: message
    });
};

// Exporting Custom Error and Error Handler
module.exports = {
    CustomError,
    errorHandler
};
