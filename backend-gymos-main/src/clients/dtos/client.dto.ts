import { IsEmail, IsNotEmpty, IsOptional, IsPhoneNumber, IsNumber, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateClientDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsPhoneNumber()
  phone: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  gender?: string;

  @IsOptional()
  goal?: string;

  @IsOptional()
  experienceLevel?: string;

  @IsOptional()
  membershipType?: string;

  @IsOptional()
  @IsDateString()
  membershipEnd?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  monthlyPrice?: number;

  @IsOptional()
  preferredSchedule?: string;

  @IsOptional()
  acquisitionSource?: string;

  @IsOptional()
  assignedTrainer?: string;

  @IsOptional()
  notes?: string;
}

export class UpdateClientDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @IsOptional()
  birthDate?: string;

  @IsOptional()
  gender?: string;

  @IsOptional()
  goal?: string;

  @IsOptional()
  experienceLevel?: string;

  @IsOptional()
  membershipType?: string;

  @IsOptional()
  membershipEnd?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  monthlyPrice?: number;

  @IsOptional()
  membershipStatus?: string;

  @IsOptional()
  preferredSchedule?: string;

  @IsOptional()
  acquisitionSource?: string;

  @IsOptional()
  assignedTrainer?: string;

  @IsOptional()
  notes?: string;
}

export class ClientResponseDto {
  id: number;
  name: string;
  email: string;
  phone: string;
  birthDate?: Date | null;
  gender?: string | null;
  goal?: string | null;
  experienceLevel?: string | null;
  membershipType?: string | null;
  joinedAt: Date;
  membershipEnd?: Date | null;
  monthlyPrice?: number | null;
  membershipStatus: string;
  status: string;
  lastCheckIn?: Date | null;
  checkInsLast30Days: number;
  averageCheckInsPerWeek: number;
  preferredSchedule?: string | null;
  churnRiskScore: number;
  churnRiskLevel: string;
  acquisitionSource?: string | null;
  assignedTrainer?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
