import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import {
  CreateEquipmentDto,
  UpdateEquipmentDto,
  CreateMaintenanceDto,
  EquipmentResponseDto,
  MaintenanceRecordDto,
} from './dtos/equipment.dto';

@Injectable()
export class EquipmentService {
  constructor(private prisma: PrismaService) {}

  async create(createEquipmentDto: CreateEquipmentDto): Promise<EquipmentResponseDto> {
    const nextMaintenanceDate = createEquipmentDto.nextMaintenance
      ? new Date(createEquipmentDto.nextMaintenance)
      : null;

    const equipment = await this.prisma.equipment.create({
      data: {
        name: createEquipmentDto.name,
        category: createEquipmentDto.category,
        brand: createEquipmentDto.brand,
        model: createEquipmentDto.model,
        serialNumber: createEquipmentDto.serialNumber,
        purchaseDate: new Date(createEquipmentDto.purchaseDate),
        warrantyEnd: createEquipmentDto.warrantyEnd ? new Date(createEquipmentDto.warrantyEnd) : null,
        price: createEquipmentDto.price,
        status: createEquipmentDto.status || 'operativo',
        location: createEquipmentDto.location,
        nextMaintenance: nextMaintenanceDate,
        maintenanceIntervalDays: createEquipmentDto.maintenanceIntervalDays || 30,
        totalUsageHours: 0,
        notes: createEquipmentDto.notes,
      },
    });

    return this.mapToResponseDto(equipment);
  }

  async findAll(filters?: {
    category?: string;
    status?: string;
  }): Promise<EquipmentResponseDto[]> {
    const where: any = {};

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const equipment = await this.prisma.equipment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return equipment.map((eq) => this.mapToResponseDto(eq));
  }

  async findOne(id: number): Promise<EquipmentResponseDto> {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id },
      include: {
        maintenanceHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!equipment) {
      throw new NotFoundException(`Equipment with ID ${id} not found`);
    }

    return this.mapToResponseDto(equipment);
  }

  async update(
    id: number,
    updateEquipmentDto: UpdateEquipmentDto,
  ): Promise<EquipmentResponseDto> {
    const data: any = { ...updateEquipmentDto };

    if (updateEquipmentDto.warrantyEnd) {
      data.warrantyEnd = new Date(updateEquipmentDto.warrantyEnd);
    }
    if (updateEquipmentDto.nextMaintenance) {
      data.nextMaintenance = new Date(updateEquipmentDto.nextMaintenance);
    }

    const equipment = await this.prisma.equipment.update({
      where: { id },
      data,
    });

    return this.mapToResponseDto(equipment);
  }

  async delete(id: number): Promise<{ message: string }> {
    await this.prisma.equipment.delete({
      where: { id },
    });

    return { message: `Equipment with ID ${id} deleted successfully` };
  }

  async scheduleMaintenance(
    equipmentId: number,
    createMaintenanceDto: CreateMaintenanceDto,
  ): Promise<MaintenanceRecordDto> {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id: equipmentId },
    });

    if (!equipment) {
      throw new NotFoundException(`Equipment with ID ${equipmentId} not found`);
    }

    const maintenance = await this.prisma.maintenanceRecord.create({
      data: {
        equipmentId,
        type: createMaintenanceDto.type,
        description: createMaintenanceDto.description,
        technician: createMaintenanceDto.technician,
        cost: createMaintenanceDto.cost,
        scheduledDate: new Date(createMaintenanceDto.scheduledDate),
        status: 'pendiente',
        notes: createMaintenanceDto.notes,
      },
    });

    // Update equipment's next maintenance date
    await this.prisma.equipment.update({
      where: { id: equipmentId },
      data: {
        nextMaintenance: new Date(createMaintenanceDto.scheduledDate),
        status: 'en_mantenimiento',
      },
    });

    return this.mapMaintenanceToDto(maintenance);
  }

  async completeMaintenance(
    equipmentId: number,
    maintenanceId: number,
    notes?: string,
  ): Promise<{ equipment: EquipmentResponseDto; maintenance: MaintenanceRecordDto }> {
    // Complete maintenance record
    const maintenance = await this.prisma.maintenanceRecord.update({
      where: { id: maintenanceId },
      data: {
        status: 'completado',
        completedDate: new Date(),
        notes: notes,
      },
    });

    // Update equipment status
    const equipment = await this.prisma.equipment.update({
      where: { id: equipmentId },
      data: {
        status: 'operativo',
        lastMaintenance: new Date(),
        nextMaintenance: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Next maintenance in 30 days
      },
    });

    return {
      equipment: this.mapToResponseDto(equipment),
      maintenance: this.mapMaintenanceToDto(maintenance),
    };
  }

  async getMaintenanceHistory(equipmentId: number): Promise<MaintenanceRecordDto[]> {
    const records = await this.prisma.maintenanceRecord.findMany({
      where: { equipmentId },
      orderBy: { scheduledDate: 'desc' },
    });

    return records.map((record) => this.mapMaintenanceToDto(record));
  }

  private mapToResponseDto(equipment): EquipmentResponseDto {
    return {
      id: equipment.id,
      name: equipment.name,
      category: equipment.category,
      brand: equipment.brand,
      model: equipment.model,
      serialNumber: equipment.serialNumber,
      purchaseDate: equipment.purchaseDate,
      warrantyEnd: equipment.warrantyEnd,
      price: equipment.price,
      status: equipment.status,
      location: equipment.location,
      lastMaintenance: equipment.lastMaintenance,
      nextMaintenance: equipment.nextMaintenance,
      maintenanceIntervalDays: equipment.maintenanceIntervalDays,
      totalUsageHours: equipment.totalUsageHours,
      notes: equipment.notes,
      createdAt: equipment.createdAt,
      updatedAt: equipment.updatedAt,
    };
  }

  private mapMaintenanceToDto(record): MaintenanceRecordDto {
    return {
      id: record.id,
      equipmentId: record.equipmentId,
      type: record.type,
      description: record.description,
      technician: record.technician,
      cost: record.cost,
      scheduledDate: record.scheduledDate,
      completedDate: record.completedDate,
      status: record.status,
      notes: record.notes,
      createdAt: record.createdAt,
    };
  }
}
