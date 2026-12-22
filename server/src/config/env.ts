import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
 
const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
dotenv.config({ path: path.join(serverRoot, '.env') });
 
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(10),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(14).default(10),
  ADMIN_NAME: z.string().default('RoboLearn Admin'),
  ADMIN_EMAIL: z.string().default('admin@robolearn.local'),
  ADMIN_PASSWORD: z.string().default(''),
  ANTHROPIC_API_KEY: z.string().default(''),
  ANTHROPIC_MODEL: z.string().default('claude-haiku-5-5'),
  ARDUINO_CLI_PATH: z.string().default(''),
    CERT_DIR: z.string().default('certificates'),
  CERT_TEMPLATE: z.string().default('assets/certificate_base_clean.png'),
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  SMTP_USER: z.string().default(''),
  SMTP_PASSWORD: z.string().default(''),
  SMTP_FROM: z.string().default(''),
  APP_URL: z.string().default('http://localhost:5173'),

});
 
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues)
    console.error(` - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}
 
export const env = parsed.data;
export const uploadRoot = path.isAbsolute(env.UPLOAD_DIR)
  ? env.UPLOAD_DIR
  : path.join(serverRoot, env.UPLOAD_DIR);
  const resolveInServer = (p: string) => (path.isAbsolute(p) ? p : path.join(serverRoot, p));
export const certRoot = resolveInServer(env.CERT_DIR);
export const certTemplatePath = resolveInServer(env.CERT_TEMPLATE);

