
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { authenticate, signToken } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';

const router = Router();

if (env.NODE_ENV !== 'test') {
  router.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 30,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
}

const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Student name must be at least 2 characters').max(80),
    email: z.string().trim().toLowerCase().email('Please provide a valid email address'),
    phone: z
      .string()
      .trim()
      .regex(PHONE_RE, 'Please provide a valid phone number')
      .refine((v) => v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15, {
        message: 'Phone number must contain between 7 and 15 digits',
      }),
    password: z.string().min(8, 'Password must be at least 8 characters').max(100),
    confirmPassword: z.string().optional(),
    institution: z.string().trim().min(1, 'School name is required').max(120),
    department: z.string().trim().max(80).optional().default(''),
    course: z.string().trim().max(80).optional().default(''),
    yearOfStudy: z.string().trim().min(1, 'Grade / Class is required').max(40),
  })
  .refine((d) => !d.confirmPassword || d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
  role: z.enum(['student', 'admin']).optional(),
});

const publicUser = (u: {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  role: string;
  institution?: string;
  department?: string;
  course?: string;
  yearOfStudy?: string;
  createdAt?: Date;
}) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  phone: u.phone ?? '',
  role: u.role,
  institution: u.institution ?? '',
  department: u.department ?? '',
  course: u.course ?? '',
  yearOfStudy: u.yearOfStudy ?? '',
  createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : undefined,
});

// Public registration always creates a student.
// Admins are created with `npm run seed`.
router.post('/register', async (req, res) => {
  const body = registerSchema.parse(req.body);

  if (await User.exists({ email: body.email })) {
    throw new ApiError(409, 'That email is already registered');
  }

  const user = await User.create({
    name: body.name,
    email: body.email,
    phone: body.phone,
    passwordHash: await bcrypt.hash(body.password, env.BCRYPT_ROUNDS),
    role: 'student',
    institution: body.institution,
    department: body.department,
    course: body.course,
    yearOfStudy: body.yearOfStudy,
  });

  res.status(201).json({
    token: signToken(String(user._id), user.role),
    user: publicUser(user),
  });
});

router.post('/login', async (req, res) => {
  const body = loginSchema.parse(req.body);

  const user = await User.findOne({ email: body.email }).select(
    '+passwordHash',
  );

  const ok = user
    ? await bcrypt.compare(body.password, user.passwordHash)
    : false;

  if (!user || !ok) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  if (body.role && user.role !== body.role) {
    const actualLabel = user.role === 'admin' ? 'Admin' : 'Student';
    throw new ApiError(
      403,
      `This account is registered as ${actualLabel}. Please select the ${actualLabel} role to sign in.`,
    );
  }

  res.json({
    token: signToken(String(user._id), user.role),
    user: publicUser(user),
  });
});

// Return the latest user profile.
router.get('/me', authenticate, async (req, res) => {
  const user = await User.findById(req.user!.id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.json({ user: publicUser(user) });
});

// JWTs are stateless: logout means the client forgets the token.
router.post('/logout', authenticate, (_req, res) => {
  res.status(204).end();
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .regex(PHONE_RE, 'Please provide a valid phone number')
    .refine((v) => v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15, {
      message: 'Phone number must contain between 7 and 15 digits',
    })
    .optional(),
  institution: z.string().trim().min(1).max(120),
  department: z.string().trim().max(80).optional(),
  course: z.string().trim().max(80).optional(),
  yearOfStudy: z.string().trim().min(1).max(40),
});

// Update the authenticated user's profile.
router.put('/profile', authenticate, async (req, res) => {
  const body = profileSchema.parse(req.body);

  const user = await User.findByIdAndUpdate(
    req.user!.id,
    body,
    { new: true, runValidators: true },
  );

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.json({ user: publicUser(user) });
});

export default router;
