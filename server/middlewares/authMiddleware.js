import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getAdminModel } from '../config/index.js';
import AppError from '../utils/AppError.js';

export const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get Admin model safely
            const AdminModel = await getAdminModel();

            // Get user from the token - check Admin DB first then User DB
            const sensitiveFields = '-password -otp -otpExpires -mobileOtp -mobileOtpExpires';
            let user = null;
            if (AdminModel) {
                user = await AdminModel.findById(decoded.id).select(sensitiveFields);
            }
            if (!user) {
                user = await User.findById(decoded.id).select(sensitiveFields);
            }
            
            req.user = user;

            if (!req.user) {
                return next(new AppError('User belonging to this token no longer exists.', 401));
            }

            next();
        } catch (error) {
            console.error(error);
            return next(new AppError('Not authorized, token failed', 401));
        }
    }

    if (!token) {
        return next(new AppError('Not authorized, no token', 401));
    }
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(
                new AppError(`User role ${req.user?.role || 'unknown'} is not authorized to access this route`, 403)
            );
        }
        if (req.user.role === 'ca' && req.user.adminStatus !== 'approved') {
            return next(new AppError('CA account is not approved for this action', 403));
        }
        next();
    };
};
