import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PlanTier, UserRole } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/error.middleware.js';

function slugifyOrg(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'org'}-${suffix}`;
}

function signJwt(payload: {
  userId: string;
  organizationId: string;
  role: string;
  email: string;
}) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  organizationName: string;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const created = await prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: {
        name: input.organizationName.trim(),
        slug: slugifyOrg(input.organizationName),
        plan: PlanTier.FREE,
        contactEmail: normalizedEmail,
      },
    });

    const user = await tx.user.create({
      data: {
        name: input.name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: UserRole.OWNER,
        organizationId: org.id,
      },
      include: {
        organization: true,
      },
    });

    return user;
  });

  const token = signJwt({
    userId: created.id,
    organizationId: created.organizationId,
    role: created.role,
    email: created.email,
  });

  return {
    token,
    user: {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      organization: created.organization,
    },
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const normalizedEmail = input.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { organization: true },
  });

  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const token = signJwt({
    userId: user.id,
    organizationId: user.organizationId,
    role: user.role,
    email: user.email,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organization: user.organization,
    },
  };
}

export async function getCurrentProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      organization: true,
    },
  });

  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User account not found.');
  }

  return user;
}

export async function updateProfileAndOrg(
  userId: string,
  organizationId: string,
  input: {
    name?: string;
    organizationName?: string;
    contactEmail?: string;
    contactPhone?: string;
    website?: string;
    plan?: PlanTier;
  },
) {
  return prisma.$transaction(async (tx) => {
    if (input.name) {
      await tx.user.update({
        where: { id: userId },
        data: { name: input.name.trim() },
      });
    }

    if (
      input.organizationName !== undefined ||
      input.contactEmail !== undefined ||
      input.contactPhone !== undefined ||
      input.website !== undefined ||
      input.plan !== undefined
    ) {
      await tx.organization.update({
        where: { id: organizationId },
        data: {
          ...(input.organizationName !== undefined
            ? { name: input.organizationName.trim() }
            : {}),
          ...(input.contactEmail !== undefined
            ? { contactEmail: input.contactEmail.trim() || null }
            : {}),
          ...(input.contactPhone !== undefined
            ? { contactPhone: input.contactPhone.trim() || null }
            : {}),
          ...(input.website !== undefined ? { website: input.website.trim() || null } : {}),
          ...(input.plan !== undefined ? { plan: input.plan } : {}),
        },
      });
    }

    return tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        organization: true,
      },
    });
  });
}

export async function updatePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect.');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}
