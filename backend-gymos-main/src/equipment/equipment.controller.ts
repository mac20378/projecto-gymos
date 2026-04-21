import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { EquipmentService } from './equipment.service';
import {
  CreateEquipmentDto,
  UpdateEquipmentDto,
  CreateMaintenanceDto,
  EquipmentResponseDto,
  MaintenanceRecordDto,
} from './dtos/equipment.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@Controller('equipment')
@UseGuards(JwtAuthGuard)
export class EquipmentController {
  constructor(private equipmentService: EquipmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createEquipmentDto: CreateEquipmentDto): Promise<EquipmentResponseDto> {
    return this.equipmentService.create(createEquipmentDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query('category') category?: string,
    @Query('status') status?: string,
  ): Promise<EquipmentResponseDto[]> {
    return this.equipmentService.findAll({ category, status });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<EquipmentResponseDto> {
    return this.equipmentService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEquipmentDto: UpdateEquipmentDto,
  ): Promise<EquipmentResponseDto> {
    return this.equipmentService.update(id, updateEquipmentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    return this.equipmentService.delete(id);
  }

  @Post(':id/maintenance')
  @HttpCode(HttpStatus.CREATED)
  async scheduleMaintenance(
    @Param('id', ParseIntPipe) id: number,
    @Body() createMaintenanceDto: CreateMaintenanceDto,
  ): Promise<MaintenanceRecordDto> {
    return this.equipmentService.scheduleMaintenance(id, createMaintenanceDto);
  }

  @Patch(':equipmentId/maintenance/:maintenanceId/complete')
  @HttpCode(HttpStatus.OK)
  async completeMaintenance(
    @Param('equipmentId', ParseIntPipe) equipmentId: number,
    @Param('maintenanceId', ParseIntPipe) maintenanceId: number,
    @Body() data: { notes?: string },
  ): Promise<{ equipment: EquipmentResponseDto; maintenance: MaintenanceRecordDto }> {
    return this.equipmentService.completeMaintenance(equipmentId, maintenanceId, data.notes);
  }

  @Get(':id/maintenance')
  @HttpCode(HttpStatus.OK)
  async getMaintenanceHistory(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MaintenanceRecordDto[]> {
    return this.equipmentService.getMaintenanceHistory(id);
  }
}
