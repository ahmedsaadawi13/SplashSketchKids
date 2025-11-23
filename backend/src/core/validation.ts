import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { ValidationError } from './AppError';

// Validation middleware
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details.map((detail) => detail.message).join(', ');
      return next(new ValidationError(errorMessage));
    }

    req.body = value;
    next();
  };
};

// Common validation schemas
export const validationSchemas = {
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  id: Joi.number().integer().positive().required(),
  tenantId: Joi.number().integer().positive(),
  name: Joi.string().min(2).max(255).required(),
  description: Joi.string().max(1000),
  role: Joi.string().valid('platform_admin', 'tenant_admin', 'teacher', 'parent', 'child'),
  tenantType: Joi.string().valid('school', 'family', 'organization'),
  category: Joi.string().valid('animals', 'cars', 'characters', 'letters', 'nature', 'space', 'food', 'other'),
  difficulty: Joi.string().valid('easy', 'medium', 'hard'),
  date: Joi.date().iso(),
  boolean: Joi.boolean(),
};
