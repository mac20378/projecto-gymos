import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateClientDto, UpdateClientDto, ClientResponseDto } from './dtos/client.dto';
import { Client } from '@prisma/client';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  async create(createClientDto: CreateClientDto): Promise<ClientResponseDto> {
    const client = await this.prisma.client.create({
      data: {
        name: createClientDto.name,
        email: createClientDto.email,
        phone: createClientDto.phone,
        birthDate: createClientDto.birthDate ? new Date(createClientDto.birthDate) : null,
        gender: createClientDto.gender,
        goal: createClientDto.goal,
        experienceLevel: createClientDto.experienceLevel,
        membershipType: createClientDto.membershipType || 'basica',
        membershipEnd: createClientDto.membershipEnd ? new Date(createClientDto.membershipEnd) : null,
        monthlyPrice: createClientDto.monthlyPrice || 0,
        membershipStatus: 'activo',
        status: 'ACTIVE',
        preferredSchedule: createClientDto.preferredSchedule,
        acquisitionSource: createClientDto.acquisitionSource,
        assignedTrainer: createClientDto.assignedTrainer,
        notes: createClientDto.notes,
        churnRiskScore: 0,
        churnRiskLevel: 'bajo',
        checkInsLast30Days: 0,
        averageCheckInsPerWeek: 0,
      },
    });

    return this.mapToResponseDto(client);
  }

  async findAll(filters?: {
    search?: string;
    status?: string;
    riskLevel?: string;
    membershipType?: string;
  }): Promise<ClientResponseDto[]> {
    const where: any = {};

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters?.status) {
      where.membershipStatus = filters.status;
    }

    if (filters?.riskLevel) {
      where.churnRiskLevel = filters.riskLevel;
    }

    if (filters?.membershipType) {
      where.membershipType = filters.membershipType;
    }

    const clients = await this.prisma.client.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return clients.map((client) => this.mapToResponseDto(client));
  }

  async findOne(id: number): Promise<ClientResponseDto> {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        attendances: {
          orderBy: { attendedAt: 'desc' },
          take: 30,
        },
      },
    });

    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }

    return this.mapToResponseDto(client);
  }

  async update(
    id: number,
    updateClientDto: UpdateClientDto,
  ): Promise<ClientResponseDto> {
    const data: any = { ...updateClientDto };

    if (updateClientDto.birthDate) {
      data.birthDate = new Date(updateClientDto.birthDate);
    }
    if (updateClientDto.membershipEnd) {
      data.membershipEnd = new Date(updateClientDto.membershipEnd);
    }

    const client = await this.prisma.client.update({
      where: { id },
      data,
    });

    // Recalculate churn risk if relevant fields changed
    if (updateClientDto.experienceLevel || updateClientDto.membershipEnd) {
      const { score, level } = this.calculateChurnRisk(client);
      await this.prisma.client.update({
        where: { id },
        data: {
          churnRiskScore: score,
          churnRiskLevel: level,
        },
      });
      client.churnRiskScore = score;
      client.churnRiskLevel = level;
    }

    return this.mapToResponseDto(client);
  }

  async delete(id: number): Promise<{ message: string }> {
    await this.prisma.client.delete({
      where: { id },
    });

    return { message: `Client with ID ${id} deleted successfully` };
  }

  async recordCheckIn(
    clientId: number,
    checkInData: {
      duration?: number;
      activities?: string[];
      note?: string;
    },
  ): Promise<ClientResponseDto> {
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
    });

    if (!client) {
      throw new NotFoundException(`Client with ID ${clientId} not found`);
    }

    const now = new Date();

    // Create attendance record
    await this.prisma.attendance.create({
      data: {
        clientId,
        attendedAt: now,
        duration: checkInData.duration,
        activities: checkInData.activities ? JSON.stringify(checkInData.activities) : null,
        note: checkInData.note,
      },
    });

    // Update client stats
    const newCheckIns = client.checkInsLast30Days + 1;
    const newAvgPerWeek = Math.round((newCheckIns / 4.3) * 10) / 10;

    const { score, level } = this.calculateChurnRisk({
      ...client,
      lastCheckIn: now,
      checkInsLast30Days: newCheckIns,
      averageCheckInsPerWeek: newAvgPerWeek,
    });

    const updatedClient = await this.prisma.client.update({
      where: { id: clientId },
      data: {
        lastCheckIn: now,
        checkInsLast30Days: newCheckIns,
        averageCheckInsPerWeek: newAvgPerWeek,
        churnRiskScore: score,
        churnRiskLevel: level,
        status: 'ACTIVE',
      },
    });

    return this.mapToResponseDto(updatedClient);
  }

  async findByEmail(email: string): Promise<Client | null> {
    return this.prisma.client.findUnique({
      where: { email },
    });
  }

  /**
   * Calculate churn risk score (0-100) based on frontend algorithm
   */
  private calculateChurnRisk(client: Client): { score: number; level: string } {
    let score = 0;

    // Factor 1: Days since last visit (40% weight)
    if (client.lastCheckIn) {
      const daysSince = Math.floor(
        (Date.now() - client.lastCheckIn.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysSince > 14) score += 40;
      else if (daysSince > 7) score += 25;
      else if (daysSince > 3) score += 10;
    } else {
      score += 40;
    }

    // Factor 2: Frequency vs expected (30% weight)
    const expectedVisitsPerWeek =
      client.experienceLevel === 'principiante'
        ? 2
        : client.experienceLevel === 'intermedio'
        ? 3.5
        : 4.5;

    const frequencyRatio =
      client.averageCheckInsPerWeek / (expectedVisitsPerWeek || 3);

    if (frequencyRatio < 0.3) score += 30;
    else if (frequencyRatio < 0.6) score += 15;
    else if (frequencyRatio < 0.8) score += 5;

    // Factor 3: Membership expiry (20% weight)
    if (client.membershipEnd) {
      const daysUntilExpiry = Math.floor(
        (client.membershipEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      );

      if (daysUntilExpiry < 7) score += 20;
      else if (daysUntilExpiry < 30) score += 10;
    }

    // Factor 4: Experience level (10% weight)
    if (client.experienceLevel === 'principiante') score += 10;

    let level: string;
    if (score >= 75) level = 'critico';
    else if (score >= 50) level = 'alto';
    else if (score >= 25) level = 'medio';
    else level = 'bajo';

    return { score: Math.min(score, 100), level };
  }

  private mapToResponseDto(client: Client): ClientResponseDto {
    return {
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      birthDate: client.birthDate,
      gender: client.gender,
      goal: client.goal,
      experienceLevel: client.experienceLevel,
      membershipType: client.membershipType,
      joinedAt: client.joinedAt,
      membershipEnd: client.membershipEnd,
      monthlyPrice: client.monthlyPrice,
      membershipStatus: client.membershipStatus,
      status: client.status,
      lastCheckIn: client.lastCheckIn,
      checkInsLast30Days: client.checkInsLast30Days,
      averageCheckInsPerWeek: client.averageCheckInsPerWeek,
      preferredSchedule: client.preferredSchedule,
      churnRiskScore: client.churnRiskScore,
      churnRiskLevel: client.churnRiskLevel,
      acquisitionSource: client.acquisitionSource,
      assignedTrainer: client.assignedTrainer,
      notes: client.notes,
      createdAt: client.createdAt,
      updatedAt: client.updatedAt,
    };
  }
}
