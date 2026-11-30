import type { NextFunction, Request, Response } from 'express';
import HttpStatus from 'http-status';
import { Prisma } from '../generated/prisma/client.js';
import { ZodError } from 'zod';
import config from '../config/config.js';
import ApiError from '../helpers/apiError.js';

export const errorConverter = (
  err: unknown,
  _req: Request,
  _res: Response,
  next: NextFunction,
) => {
  let error = err;

  if (
    error instanceof SyntaxError &&
    'status' in error &&
    error.status === 400
  ) {
    error = new ApiError(
      HttpStatus.BAD_REQUEST,
      'Invalid JSON Payload',
      true,
      error.stack,
    );
  }
  if (error instanceof Prisma.PrismaClientValidationError) {
    error = new ApiError(
      HttpStatus.BAD_REQUEST,
      'Invalid request data',
      true,
      error.stack,
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        error = new ApiError(
          HttpStatus.CONFLICT,
          'A record with this value already exists',
          true,
          error.stack,
        );
        break;

      case 'P2025':
        error = new ApiError(
          HttpStatus.NOT_FOUND,
          'Requested record was not found',
          true,
          error.stack,
        );
        break;

      case 'P2003':
        error = new ApiError(
          HttpStatus.BAD_REQUEST,
          'Invalid related record',
          true,
          error.stack,
        );
        break;

      default:
        if (config.env === 'development') {
          console.error('Unhandled Prisma Error:', {
            code: error.code,
            message: error.message,
            meta: error.meta,
          });
        }

        error = new ApiError(
          HttpStatus.INTERNAL_SERVER_ERROR,
          'Database request failed',
          false,
          error.stack,
        );
    }
  }

  if (error instanceof ZodError) {
    const message = error.issues.map(issue => issue.message).join(', ');
    error = new ApiError(HttpStatus.BAD_REQUEST, message, true, error.stack);
  }

  // unexpected error
  if (!(error instanceof ApiError)) {
    const statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    const message =
      error instanceof Error ? error.message : 'Something went wrong';
    const stack = error instanceof Error ? error.stack : undefined;
    error = new ApiError(statusCode, message, false, stack);
  }

  next(error);
};

export const errorHandler = (
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  let { statusCode, message } = err;

  if (config.env === 'production' && !err.isOperational) {
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    message = 'Internal Server Error';
  }

  if (config.env === 'development') {
    console.log('DevError:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(config.env === 'development' && {
      stack: err.stack,
    }),
  });
};
