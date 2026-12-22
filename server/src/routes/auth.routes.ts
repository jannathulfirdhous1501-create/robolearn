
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

const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(100),
  institution: z.string().trim().min(1).max(120),
  department: z.string().trim().min(1).max(80),
  course: z.string().trim().min(1).max(80),
  yearOfStudy: z.string().trim().min(1).max(20),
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
  role: string;
  institution?: string;
  department?: string;
  course?: string;
  yearOfStudy?: string;
}) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  institution: u.institution ?? '',
  department: u.department ?? '',
  course: u.course ?? '',
  yearOfStudy: u.yearOfStudy ?? '',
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
  name: z.string().trim().min(1).max(80),
  institution: z.string().trim().min(1).max(120),
  department: z.string().trim().min(1).max(80),
  course: z.string().trim().min(1).max(80),
  yearOfStudy: z.string().trim().min(1).max(20),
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
