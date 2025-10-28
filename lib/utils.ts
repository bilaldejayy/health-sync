import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Password utilities
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

// Token generation
export function generateEmailVerificationToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function generateJWT(userId: string): string {
  // This is a simple implementation - you might want to use a proper JWT library
  const payload = {
    userId,
    exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 7), // 7 days
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}