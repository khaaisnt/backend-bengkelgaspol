"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const errorHandler = (err, _req, res, _next) => {
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            message: "Validation error",
            errors: err.flatten(),
        });
    }
    const statusCode = err.status ?? 500;
    const message = err.message ?? "Internal Server Error";
    return res.status(statusCode).json({ message });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=error.middleware.js.map