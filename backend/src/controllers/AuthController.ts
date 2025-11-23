import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/AuthService';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';
import { TenantModel } from '../models/TenantModel';
import Joi from 'joi';
import { validate, validationSchemas } from '../core/validation';

const registerSchema = Joi.object({
  tenant_name: Joi.string().min(2).max(255).required(),
  tenant_type: validationSchemas.tenantType.required(),
  admin_name: validationSchemas.name,
  admin_email: validationSchemas.email,
  admin_password: validationSchemas.password,
});

const loginSchema = Joi.object({
  email: validationSchemas.email,
  password: Joi.string().required(),
});

export const AuthController = {
  // Register new tenant with admin user
  register: [
    validate(registerSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const { tenant_name, tenant_type, admin_name, admin_email, admin_password } = req.body;

      const result = await AuthService.registerTenant(
        tenant_name,
        tenant_type,
        admin_name,
        admin_email,
        admin_password
      );

      res.status(201).json({
        success: true,
        data: result,
        message: 'Registration successful',
      });
    }),
  ],

  // Login
  login: [
    validate(loginSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const { email, password } = req.body;

      const result = await AuthService.login(email, password);

      res.json({
        success: true,
        data: result,
        message: 'Login successful',
      });
    }),
  ],

  // Get current user
  me: asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await AuthService.verifyToken(
      req.headers.authorization?.replace('Bearer ', '') || ''
    );

    const tenant = await TenantModel.findById(user.tenant_id);

    res.json({
      success: true,
      data: {
        user,
        tenant,
      },
    });
  }),

  // Logout (client-side token removal)
  logout: asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json({
      success: true,
      message: 'Logout successful',
    });
  }),
};
