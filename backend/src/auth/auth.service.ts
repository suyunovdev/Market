import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { verifyPassword, hashPassword } from '../common/password.js';
import { normalizePhone } from '../common/phone.js';
import { toSlug, slugCandidates } from './slug.js';
import type { Role } from '../generated/prisma/client.js';
import {
  RegisterDto,
  LoginDto,
  ChangePasswordDto,
  LoginResponseDto,
  RefreshResponseDto,
  MeDto,
} from './dto/index.js';

const ME_SELECT = {
  id: true,
  fullName: true,
  username: true,
  role: true,
  mustChangePassword: true,
} as const;

/**
 * Kirish va sessiyalar (arxitektura.md 10.2).
 *
 * SKELET: login `username` bilan. T-11 da Behruzbek telefon bilan login, `storeId` payload'i,
 * `STORE_BLOCKED` va to'liq `Me` (api.md 3-bo'lim) ni qo'shadi.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly audit: AuditService,
  ) {}

  /**
   * Ro'yxatdan o'tish (arxitektura.md 7.1): bitta tranzaksiyada
   * Store (slug nomdan) → "Asosiy filial" → OWNER xodim.
   * Login sifatida telefon raqami ishlatiladi (`username` = normalizatsiya qilingan telefon).
   */
  async register(dto: RegisterDto, req: Request, res: Response): Promise<LoginResponseDto> {
    const phone = normalizePhone(dto.phone);
    if (!phone) {
      throw new BadRequestException({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: "Telefon raqam noto'g'ri",
      });
    }
    if (dto.password === phone || dto.password === dto.phone.trim()) {
      throw new BadRequestException({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: "Parol telefon raqami bilan bir xil bo'lishi mumkin emas",
      });
    }

    const existing = await this.prisma.user.findUnique({ where: { username: phone } });
    if (existing) throw phoneTaken();

    const passwordHash = await hashPassword(dto.password);
    const storeName = dto.storeName.trim();
    const base = toSlug(storeName);

    let created;
    try {
      created = await this.prisma.$transaction(async (tx) => {
        let slug: string | null = null;
        for (const candidate of slugCandidates(base)) {
          const taken = await tx.store.findUnique({ where: { slug: candidate } });
          if (!taken) {
            slug = candidate;
            break;
          }
        }
        if (!slug) {
          throw new ConflictException({
            statusCode: 409,
            code: 'SLUG_TAKEN',
            message: "Do'kon nomi band, boshqa nom tanlang",
          });
        }

        const store = await tx.store.create({ data: { name: storeName, slug, phone } });
        const branch = await tx.branch.create({
          data: { storeId: store.id, name: 'Asosiy filial', phone },
        });
        const user = await tx.user.create({
          data: {
            fullName: dto.fullName.trim(),
            username: phone,
            passwordHash,
            role: 'OWNER',
            mustChangePassword: false,
          },
        });
        return { store, branch, user };
      });
    } catch (error) {
      // Ikki bir vaqtda bir xil telefon bilan yozilsa — unique cheklov ushlaydi.
      if ((error as { code?: string }).code === 'P2002') throw phoneTaken();
      throw error;
    }

    await this.audit.log({
      actorId: created.user.id,
      action: 'CREATE',
      entity: 'Store',
      entityId: created.store.id,
      after: { name: created.store.name, slug: created.store.slug },
      ip: clientIp(req),
    });

    const accessToken = await this.generateAccessToken(created.user.id, created.user.role);
    await this.issueRefreshToken(created.user.id, req, res);
    await this.prisma.user.update({
      where: { id: created.user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken,
      user: {
        id: created.user.id,
        fullName: created.user.fullName,
        username: created.user.username,
        role: created.user.role,
        mustChangePassword: created.user.mustChangePassword,
      },
    };
  }

  /** Login: access token (15 daqiqa) + refresh token cookie'da (14 kun). */
  async login(dto: LoginDto, req: Request, res: Response): Promise<LoginResponseDto> {
    const username = dto.username.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { username } });
    const isPasswordValid = user ? await verifyPassword(dto.password, user.passwordHash) : false;

    if (!user || !isPasswordValid) {
      await this.audit.log({
        actorId: user?.id ?? null,
        action: 'LOGIN_FAILED',
        entity: 'User',
        summary: `Muvaffaqiyatsiz kirish: ${username}`,
        ip: clientIp(req),
      });
      throw new UnauthorizedException({
        statusCode: 401,
        code: 'INVALID_CREDENTIALS',
        message: "Login yoki parol noto'g'ri",
      });
    }

    if (!user.isActive) {
      throw new ForbiddenException({
        statusCode: 403,
        code: 'USER_BLOCKED',
        message: 'Xodim bloklangan',
      });
    }

    const accessToken = await this.generateAccessToken(user.id, user.role);
    await this.issueRefreshToken(user.id, req, res);
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await this.audit.log({
      actorId: user.id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user.id,
      ip: clientIp(req),
    });

    return {
      accessToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
    };
  }

  /**
   * Refresh token rotatsiyasi: eskisi bekor bo'ladi, yangisi beriladi.
   * Bekor qilingan token qayta kelsa (o'g'irlanish belgisi) — xodimning hamma sessiyalari yopiladi.
   */
  async refreshToken(req: Request, res: Response): Promise<RefreshResponseDto> {
    const rawToken = req.cookies?.rt as string | undefined;
    if (!rawToken) {
      throw new UnauthorizedException({
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: 'Sessiya topilmadi',
      });
    }

    const existingToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: this.hashToken(rawToken) },
      include: { user: true },
    });

    if (!existingToken) {
      this.clearRefreshCookie(res);
      throw new UnauthorizedException({
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: 'Sessiya yaroqsiz',
      });
    }

    if (existingToken.revokedAt) {
      await this.revokeAllSessions(existingToken.userId);
      this.clearRefreshCookie(res);
      await this.audit.log({
        actorId: existingToken.userId,
        action: 'SECURITY_ALERT',
        entity: 'RefreshToken',
        entityId: existingToken.id,
        summary: 'Bekor qilingan refresh token qayta ishlatildi — hamma sessiyalar yopildi',
        ip: clientIp(req),
      });
      throw new UnauthorizedException({
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: 'Xavfsizlik sababli hamma sessiyalar yopildi. Qaytadan kiring.',
      });
    }

    if (existingToken.expiresAt < new Date()) {
      this.clearRefreshCookie(res);
      throw new UnauthorizedException({
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: "Sessiya muddati o'tgan",
      });
    }

    if (!existingToken.user.isActive) {
      this.clearRefreshCookie(res);
      throw new ForbiddenException({
        statusCode: 403,
        code: 'USER_BLOCKED',
        message: 'Xodim bloklangan',
      });
    }

    if (existingToken.user.mustChangePassword) {
      this.clearRefreshCookie(res);
      throw new ForbiddenException({
        statusCode: 403,
        code: 'PASSWORD_CHANGE_REQUIRED',
        message: 'Avval parolni almashtiring',
      });
    }

    const newRawToken = crypto.randomBytes(32).toString('base64url');
    const expiresAt = this.refreshExpiresAt();

    // Ikki parallel refresh: faqat bittasi `revokedAt: null` ni "egallaydi".
    const rotated = await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.refreshToken.updateMany({
        where: { id: existingToken.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (claimed.count !== 1) return null;

      const newRecord = await tx.refreshToken.create({
        data: {
          userId: existingToken.userId,
          tokenHash: this.hashToken(newRawToken),
          expiresAt,
          userAgent: userAgent(req),
          ip: clientIp(req),
        },
      });
      await tx.refreshToken.update({
        where: { id: existingToken.id },
        data: { replacedById: newRecord.id },
      });
      return {
        accessToken: await this.generateAccessToken(existingToken.user.id, existingToken.user.role),
      };
    });

    if (!rotated) {
      await this.revokeAllSessions(existingToken.userId);
      this.clearRefreshCookie(res);
      throw new UnauthorizedException({
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: 'Xavfsizlik sababli hamma sessiyalar yopildi. Qaytadan kiring.',
      });
    }

    this.setRefreshCookie(res, newRawToken);
    return rotated;
  }

  /** Logout: joriy refresh token bekor qilinadi, cookie o'chiriladi. */
  async logout(req: Request, res: Response): Promise<void> {
    const rawToken = req.cookies?.rt as string | undefined;
    if (rawToken) {
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash: this.hashToken(rawToken), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    this.clearRefreshCookie(res);
  }

  async getMe(userId: number): Promise<MeDto> {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: ME_SELECT });
    if (!user) {
      throw new NotFoundException({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Xodim topilmadi',
      });
    }
    return user;
  }

  /**
   * Parolni almashtirish: joriy parol tekshiriladi; yangisi ≥ 8 belgi, login va eski parol bilan
   * bir xil emas; `mustChangePassword = false`; joriy sessiyadan boshqa hamma sessiyalar yopiladi.
   */
  async changePassword(userId: number, dto: ChangePasswordDto, req: Request): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Xodim topilmadi',
      });
    }

    if (!(await verifyPassword(dto.currentPassword, user.passwordHash))) {
      throw new UnauthorizedException({
        statusCode: 401,
        code: 'INVALID_CREDENTIALS',
        message: "Joriy parol noto'g'ri",
      });
    }
    if (dto.newPassword.toLowerCase() === user.username.toLowerCase()) {
      throw new BadRequestException({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: "Yangi parol login bilan bir xil bo'lishi mumkin emas",
      });
    }
    if (dto.newPassword === dto.currentPassword) {
      throw new BadRequestException({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: "Yangi parol joriy parol bilan bir xil bo'lishi mumkin emas",
      });
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(dto.newPassword), mustChangePassword: false },
    });

    const rawToken = req.cookies?.rt as string | undefined;
    const currentTokenHash = rawToken ? this.hashToken(rawToken) : null;
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        tokenHash: currentTokenHash ? { not: currentTokenHash } : undefined,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    await this.audit.log({
      actorId: userId,
      action: 'CHANGE_PASSWORD',
      entity: 'User',
      entityId: userId,
      ip: clientIp(req),
    });
  }

  /** Xodimning hamma sessiyalarini yopish (bloklash, parolni tiklash — T-16). */
  async revokeAllSessions(userId: number): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  // ---------- yordamchi metodlar ----------

  private async generateAccessToken(userId: number, role: Role): Promise<string> {
    const expiresIn = (this.configService.get<string>('JWT_ACCESS_TTL') ||
      '15m') as unknown as JwtSignOptions['expiresIn'];
    return this.jwtService.signAsync(
      { sub: userId, role },
      { secret: this.configService.get<string>('JWT_ACCESS_SECRET'), expiresIn },
    );
  }

  private async issueRefreshToken(userId: number, req: Request, res: Response): Promise<void> {
    const rawToken = crypto.randomBytes(32).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(rawToken),
        expiresAt: this.refreshExpiresAt(),
        userAgent: userAgent(req),
        ip: clientIp(req),
      },
    });
    this.setRefreshCookie(res, rawToken);
  }

  private refreshExpiresAt(): Date {
    const days = this.configService.get<number>('REFRESH_TTL_DAYS', 14);
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private setRefreshCookie(res: Response, token: string): void {
    const days = this.configService.get<number>('REFRESH_TTL_DAYS', 14);
    res.cookie('rt', token, {
      httpOnly: true,
      secure: this.configService.get<boolean>('COOKIE_SECURE', false),
      sameSite: 'strict',
      path: '/api/auth',
      maxAge: days * 24 * 60 * 60 * 1000,
    });
  }

  private clearRefreshCookie(res: Response): void {
    res.clearCookie('rt', { httpOnly: true, sameSite: 'strict', path: '/api/auth' });
  }
}

function phoneTaken(): ConflictException {
  return new ConflictException({
    statusCode: 409,
    code: 'PHONE_TAKEN',
    message: 'Bu raqam bilan do\'kon allaqachon ochilgan. Kirish bo\'limidan kiring.',
  });
}

function clientIp(req: Request): string | null {
  return req.ip || req.socket?.remoteAddress || null;
}

function userAgent(req: Request): string | null {
  const value = req.headers['user-agent'];
  return typeof value === 'string' ? value.slice(0, 300) : null;
}
