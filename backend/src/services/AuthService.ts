import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import config from '../config/env';
import { UserModel } from '../models/UserModel';
import { TenantModel } from '../models/TenantModel';
import { UnauthorizedError, ConflictError, ValidationError } from '../core/AppError';
import { UserRole, TenantType } from '@splashsketch/shared';

export class AuthService {
  private static readonly SALT_ROUNDS = 10;

  // Hash password
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  // Compare password
  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  // Generate JWT token
  static generateToken(userId: number, tenantId: number, email: string, role: UserRole): string {
    return jwt.sign(
      { id: userId, tenant_id: tenantId, email, role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }

  // Register new tenant with admin user
  static async registerTenant(
    tenantName: string,
    tenantType: TenantType,
    adminName: string,
    adminEmail: string,
    adminPassword: string
  ) {
    // Check if email already exists
    const existingTenant = await TenantModel.findByEmail(adminEmail);
    if (existingTenant) {
      throw new ConflictError('Email already registered');
    }

    // Validate password strength
    if (adminPassword.length < 8) {
      throw new ValidationError('Password must be at least 8 characters long');
    }

    // Create tenant
    const tenant = await TenantModel.create(tenantName, tenantType, adminEmail);

    // Hash password
    const passwordHash = await this.hashPassword(adminPassword);

    // Create admin user
    const user = await UserModel.create(
      tenant.id,
      adminName,
      adminEmail,
      passwordHash,
      'tenant_admin'
    );

    // Generate token
    const token = this.generateToken(user.id, user.tenant_id, user.email, user.role);

    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    return {
      token,
      user: userWithoutPassword,
      tenant,
    };
  }

  // Login
  static async login(email: string, password: string) {
    // Find user by email
    const user = await UserModel.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Check if user is active
    if (user.status !== 'active') {
      throw new UnauthorizedError('Account is not active');
    }

    // Verify password
    const isPasswordValid = await this.comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Get tenant
    const tenant = await TenantModel.findById(user.tenant_id);
    if (!tenant) {
      throw new UnauthorizedError('Tenant not found');
    }

    // Check if tenant is active
    if (tenant.status === 'suspended' || tenant.status === 'inactive') {
      throw new UnauthorizedError('Tenant account is not active');
    }

    // Generate token
    const token = this.generateToken(user.id, user.tenant_id, user.email, user.role);

    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    return {
      token,
      user: userWithoutPassword,
      tenant,
    };
  }

  // Verify token and get user
  static async verifyToken(token: string) {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as any;
      const user = await UserModel.findById(decoded.id);

      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      const { password_hash, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}
