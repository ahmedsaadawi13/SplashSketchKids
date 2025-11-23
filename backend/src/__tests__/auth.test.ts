import { AuthService } from '../services/AuthService';

describe('AuthService', () => {
  describe('Password hashing', () => {
    it('should hash password', async () => {
      const password = 'testpassword123';
      const hash = await AuthService.hashPassword(password);

      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should compare password correctly', async () => {
      const password = 'testpassword123';
      const hash = await AuthService.hashPassword(password);

      const isValid = await AuthService.comparePassword(password, hash);
      expect(isValid).toBe(true);

      const isInvalid = await AuthService.comparePassword('wrongpassword', hash);
      expect(isInvalid).toBe(false);
    });
  });

  describe('Token generation', () => {
    it('should generate JWT token', () => {
      const token = AuthService.generateToken(1, 1, 'test@example.com', 'tenant_admin');

      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3);
    });
  });
});
