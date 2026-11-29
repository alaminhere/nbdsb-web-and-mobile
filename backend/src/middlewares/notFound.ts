import type { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import ApiError from '../helpers/apiError.js';

const notFound = (req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(httpStatus.NOT_FOUND, `NotFound ${req.originalUrl}`));
};

export default notFound;
