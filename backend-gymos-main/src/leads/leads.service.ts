import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateLeadDto, UpdateLeadDto, LeadResponseDto, LeadStatus } from './dtos/lead.dto';

@Injectable()
export class LeadsService {
  constructor(private prisma: PrismaService) {}

  async create(createLeadDto: CreateLeadDto): Promise<LeadResponseDto> {
    // Auto-calculate conversion probability
    let probability = 30; // base
    if (createLeadDto.source === 'referido') probability += 25;
    if (createLeadDto.source === 'instagram') probability += 15;
    if (createLeadDto.budget >= 100000) probability += 10;
    probability = Math.min(probability, 95);

    const lead = await this.prisma.lead.create({
      data: {
        name: createLeadDto.name,
        email: createLeadDto.email,
        phone: createLeadDto.phone,
        fitnessGoal: createLeadDto.fitnessGoal,
        budget: createLeadDto.budget,
        source: createLeadDto.source,
        status: createLeadDto.status || LeadStatus.nuevo,
        assignedAdvisor: createLeadDto.assignedAdvisor || 'Sin asignar',
        conversionProbability: probability,
        notes: createLeadDto.notes,
      },
    });

    return this.mapToResponseDto(lead);
  }

  async findAll(filters?: {
    status?: string;
    source?: string;
  }): Promise<LeadResponseDto[]> {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.source) {
      where.source = filters.source;
    }

    const leads = await this.prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return leads.map((lead) => this.mapToResponseDto(lead));
  }

  async findOne(id: number): Promise<LeadResponseDto> {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
    });

    if (!lead) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }

    return this.mapToResponseDto(lead);
  }

  async update(id: number, updateLeadDto: UpdateLeadDto): Promise<LeadResponseDto> {
    const lead = await this.prisma.lead.update({
      where: { id },
      data: updateLeadDto,
    });

    return this.mapToResponseDto(lead);
  }

  async moveLead(id: number, newStatus: LeadStatus): Promise<LeadResponseDto> {
    // Auto-calculate probability based on status
    const probabilityMap = {
      nuevo: 30,
      contactado: 40,
      tour_agendado: 55,
      tour_realizado: 65,
      propuesta: 75,
      negociacion: 85,
      cerrado_ganado: 100,
      cerrado_perdido: 0,
    };

    const lead = await this.prisma.lead.update({
      where: { id },
      data: {
        status: newStatus,
        conversionProbability: probabilityMap[newStatus] || 30,
      },
    });

    return this.mapToResponseDto(lead);
  }

  async delete(id: number): Promise<{ message: string }> {
    await this.prisma.lead.delete({
      where: { id },
    });

    return { message: `Lead with ID ${id} deleted successfully` };
  }

  private mapToResponseDto(lead): LeadResponseDto {
    return {
      id: lead.id,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      fitnessGoal: lead.fitnessGoal,
      budget: lead.budget,
      source: lead.source,
      status: lead.status,
      assignedAdvisor: lead.assignedAdvisor,
      conversionProbability: lead.conversionProbability,
      notes: lead.notes,
      createdAt: lead.createdAt,
      updatedAt: lead.updatedAt,
    };
  }
}
