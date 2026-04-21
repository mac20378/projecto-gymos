import { IsEmail, IsNotEmpty, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export enum LeadStatus {
  nuevo = 'nuevo',
  contactado = 'contactado',
  tour_agendado = 'tour_agendado',
  tour_realizado = 'tour_realizado',
  propuesta = 'propuesta',
  negociacion = 'negociacion',
  cerrado_ganado = 'cerrado_ganado',
  cerrado_perdido = 'cerrado_perdido',
}

export class CreateLeadDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsNotEmpty()
  phone: string;

  @IsNotEmpty()
  fitnessGoal: string;

  @IsNumber()
  @Type(() => Number)
  budget: number;

  @IsNotEmpty()
  source: string;

  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;

  @IsOptional()
  assignedAdvisor?: string;

  @IsOptional()
  notes?: string;
}

export class UpdateLeadDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  phone?: string;

  @IsOptional()
  fitnessGoal?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  budget?: number;

  @IsOptional()
  source?: string;

  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;

  @IsOptional()
  assignedAdvisor?: string;

  @IsOptional()
  notes?: string;
}

export class LeadResponseDto {
  id: number;
  name: string;
  email: string;
  phone: string;
  fitnessGoal: string;
  budget: number;
  source: string;
  status: string;
  assignedAdvisor?: string;
  conversionProbability: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
