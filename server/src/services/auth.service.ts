import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel, IUser } from '../models/User.js';
import { env } from '../config/env.js';

export interface AuthTokens {
  token: string;
  user: Omit<IUser, 'passwordHash'>;
}

export class AuthService {
  static async register(data: {
    name: string;
    email: string;
    password: string;
    currency?: string;
  }): Promise<AuthTokens> {
    const existing = UserModel.findByEmail(data.email);
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    if (data.password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = UserModel.create({
      name: data.name,
      email: data.email,
      passwordHash,
      currency: data.currency || 'INR'
    });

    const token = this.generateToken(user.id, user.email);

    const { passwordHash: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }

  static async login(email: string, password: string): Promise<AuthTokens> {
    const user = UserModel.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password.');
    }

    const token = this.generateToken(user.id, user.email);
    const { passwordHash: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }

  static async changePassword(userId: string, currentPass: string, newPass: string): Promise<void> {
    const user = UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }

    const isMatch = await bcrypt.compare(currentPass, user.passwordHash);
    if (!isMatch) {
      throw new Error('Current password is incorrect.');
    }

    if (newPass.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPass, salt);

    UserModel.update(userId, { passwordHash });
  }

  private static generateToken(id: string, email: string): string {
    return jwt.sign({ id, email }, env.JWT_SECRET, {
      expiresIn: '7d'
    });
  }
}
