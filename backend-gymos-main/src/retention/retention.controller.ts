import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  ParseIntPipe,
  Body,
} from '@nestjs/common';
import { RetentionService } from './retention.service';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@Controller('retention')
@UseGuards(JwtAuthGuard)
export class RetentionController {
  constructor(private retentionService: RetentionService) {}

  @Get('status')
  @HttpCode(HttpStatus.OK)
  async getStatus() {
    return this.retentionService.getStatus();
  }

  @Post('recalculate')
  @HttpCode(HttpStatus.OK)
  async recalculateStatus() {
    return this.retentionService.recalculateStatus();
  }

  @Get('alerts')
  @HttpCode(HttpStatus.OK)
  async getAlerts(
    @Query('severity') severity?: string,
    @Query('status') status?: string,
  ) {
    return this.retentionService.getAlerts({ severity, status });
  }

  @Post('alerts/generate')
  @HttpCode(HttpStatus.CREATED)
  async generateAlerts() {
    return this.retentionService.generateAlerts();
  }

  @Patch('alerts/:id/resolve')
  @HttpCode(HttpStatus.OK)
  async resolveAlert(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { notes?: string },
  ) {
    return this.retentionService.resolveAlert(id, data.notes);
  }
}
