import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      where: { isActive: true },
      select: { id: true, fullName: true, username: true, role: true },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, fullName: true, username: true, role: true, isActive: true, mustChangePassword: true },
    });
    if (!user) throw new NotFoundException(`ID=${id} bo‘lgan xodim topilmadi`);
    return user;
  }

  async create(dto: CreateUserDto) {
    return this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        username: dto.username,
        passwordHash: dto.password, // real app: hash it
        role: dto.role as any,
      },
    });
  }

  async update(id: number, dto: UpdateUserDto) {
    await this.findOne(id); // not found xatoni oldini olish
    return this.prisma.user.update({
      where: { id },
      data: {
        fullName: dto.fullName,
        username: dto.username,
        passwordHash: dto.password,
        role: dto.role,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
