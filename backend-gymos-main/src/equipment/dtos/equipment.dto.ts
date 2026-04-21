import { IsNotEmpty, IsOptional, IsNumber, IsDateString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export enum EquipmentStatus {
  operativo = 'operativo',
  en_mantenimiento = 'en_mantenimiento',
  fuera_servicio = 'fuera_servicio',
  nuevo = 'nuevo',
}

export enum MaintenanceType {
  preventivo = 'preventivo',
  correctivo = 'correctivo',
  inspeccion = 'inspeccion',
}

export enum MaintenanceStatus {
  pendiente = 'pendiente',
  en_progreso = 'en_progreso',
  completado = 'completado',
}

export class CreateEquipmentDto {
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  category: string;

  @IsOptional()
  brand?: string;

  @IsOptional()
  model?: string;

  @IsOptional()
  serialNumber?: string;

  @IsDateString()
  purchaseDate: string;

  @IsOptional()
  @IsDateString()
  warrantyEnd?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsEnum(EquipmentStatus)
  status?: EquipmentStatus;

  @IsOptional()
  location?: string;

  @IsOptional()
  @IsDateString()
  nextMaintenance?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maintenanceIntervalDays?: number;

  @IsOptional()
  notes?: string;
}

export class UpdateEquipmentDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  category?: string;

  @IsOptional()
  brand?: string;

  @IsOptional()
  model?: string;

  @IsOptional()
  serialNumber?: string;

  @IsOptional()
  @IsDateString()
  warrantyEnd?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsEnum(EquipmentStatus)
  status?: EquipmentStatus;

  @IsOptional()
  location?: string;

  @IsOptional()
  @IsDateString()
  nextMaintenance?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maintenanceIntervalDays?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  totalUsageHours?: number;

  @IsOptional()
  notes?: string;
}

export class CreateMaintenanceDto {
  @IsNotEmpty()
  type: string;

  @IsNotEmpty()
  description: string;

  @IsOptional()
  technician?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  cost?: number;

  @IsDateString()
  scheduledDate: string;

  @IsOptional()
  notes?: string;
}

export class EquipmentResponseDto {
  id: number;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate: Date;
  warrantyEnd?: Date;
  price?: number;
  status: string;
  location?: string;
  lastMaintenance?: Date;
  nextMaintenance?: Date;
  maintenanceIntervalDays: number;
  totalUsageHours?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class MaintenanceRecordDto {
  id: number;
  equipmentId: number;
  type: string;
  description: string;
  technician?: string;
  cost?: number;
  scheduledDate: Date;
  completedDate?: Date;
  status: string;
  notes?: string;
  createdAt: Date;
}
