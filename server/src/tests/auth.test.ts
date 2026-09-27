import { describe, it, expect, beforeAll } from 'vitest';
import { connectDB } from '../config/db.js';
import { AuthService } from '../services/auth.service.js';
import { UserModel } from '../models/User.js';

describe('Authentication & Authorization Flow', () => {
  beforeAll(async () => {
    await connectDB();
  });

  const testEmail = `testuser_${Date.now()}@example.com`;
  const testPassword = 'SecurePassword123!';

  it('registers a new user with hashed password', async () => {
    const res = await AuthService.register({
      name: 'Test Engineer',
      email: testEmail,
      password: testPassword,
      currency: 'INR'
    });

    expect(res.token).toBeDefined();
    expect(res.user.email).toBe(testEmail);
    expect(res.user.name).toBe('Test Engineer');
    // Ensure password hash is NOT returned to client
    expect((res.user as any).passwordHash).toBeUndefined();

    // Verify in DB that password was hashed
    const dbUser = UserModel.findByEmail(testEmail);
    expect(dbUser).not.toBeNull();
    expect(dbUser?.passwordHash).not.toBe(testPassword);
  });

  it('rejects registration with duplicate email', async () => {
    await expect(
      AuthService.register({
        name: 'Another User',
        email: testEmail,
        password: 'Password123!'
      })
    ).rejects.toThrow('already exists');
  });

  it('logs in registered user with correct credentials', async () => {
    const res = await AuthService.login(testEmail, testPassword);
    expect(res.token).toBeDefined();
    expect(res.user.email).toBe(testEmail);
  });

  it('rejects login with invalid password', async () => {
    await expect(
      AuthService.login(testEmail, 'WrongPassword999!')
    ).rejects.toThrow('Invalid email or password');
  });
});
