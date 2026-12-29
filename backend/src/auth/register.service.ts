import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '../generated/prisma/client.js';
import type { RegisterDto, RegisterResponseDto } from './dto/register.dto.js';
import { computeTrialExpiry, validateRegisterInput } from './register-rules.js';
import { FALLBACK_SLUG, slugCandidates } from './slug.js';

/**
 * Yangi do'kon ro'yxatdan o'tish moduli (T-12 kontrakt va biznes qoidalari).
 *
 * Eslatma: `Store`, `Branch`, `ExpenseCategory` va `AuditLog` jadvallari (T-05)
 * `main` branch'ga qo'shilgach, bu metod bitta tranzaksiyada haqiqiy bazaga yozadi:
 * Store -> "Asosiy filial" -> OWNER (mustChangePassword = false) -> 5 ta xarajat toifasi
 * -> AuditLog (CREATE Store) + real JWT accessToken va rt cookie; band telefon -> 409 PHONE_TAKEN.
 */
@Injectable()
export class RegisterService {
  constructor(private readonly configService: ConfigService) {}

  register(dto: RegisterDto): Promise<RegisterResponseDto> {
    const input = validateRegisterInput(dto);
    const trialDays = this.configService.get<number>('TRIAL_DAYS', 14);
    const slug = slugCandidates(input.storeName).next().value ?? FALLBACK_SLUG;
    const planExpiresAt = computeTrialExpiry(new Date(), trialDays).toISOString();

    return Promise.resolve({
      accessToken: 'contract-stub-access-token',
      user: {
        id: 1,
        fullName: input.fullName,
        phone: input.phone,
        role: Role.OWNER,
        branchId: null,
        mustChangePassword: false,
        telegramLinked: false,
        store: {
          id: 1,
          name: input.storeName,
          slug,
          plan: 'STANDARD',
          effectivePlan: 'STANDARD',
          planExpiresAt,
          status: 'ACTIVE',
        },
      },
    });
  }
}
