const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Server Error';

    if (err.name === 'MulterError') {
        statusCode = 400;
    } else if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid resource identifier';
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors || {}).map((e) => e.message).join(', ') || message;
    }

    const status = err.status || (statusCode >= 500 ? 'error' : 'fail');

    res.status(statusCode).json({
        success: false,
        status,
        message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

export default errorHandler;
