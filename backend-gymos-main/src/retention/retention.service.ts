import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { AppConfigService } from '@/config/app.config';
import {
  ClientStatusDto,
  RetentionStatusResponseDto,
  RecalculateRetentionResponseDto,
} from './dtos/retention.dto';

@Injectable()
export class RetentionService {
  private readonly logger = new Logger(RetentionService.name);

  constructor(
    private prisma: PrismaService,
    private appConfig: AppConfigService,
  ) {}

  /**
   * Get current retention status for all clients
   * Calculates status based on last attendance date
   */
  async getStatus(): Promise<RetentionStatusResponseDto> {
    const clients = await this.prisma.client.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();

    const active: ClientStatusDto[] = [];
    const atRisk: ClientStatusDto[] = [];
    const inactive: ClientStatusDto[] = [];

    for (const client of clients) {
      const clientStatus = this.calculateClientStatus(client);

      const mappedClient: ClientStatusDto = {
        id: client.id,
        name: client.name,
        email: client.email,
        status: client.status,
        lastAttendance: client.lastCheckIn,
        daysSinceAttendance: client.lastCheckIn
          ? Math.floor(
              (now.getTime() - client.lastCheckIn.getTime()) /
                (1000 * 60 * 60 * 24),
            )
          : null,
      };

      if (clientStatus === 'ACTIVE') {
        active.push(mappedClient);
      } else if (clientStatus === 'AT_RISK') {
        atRisk.push(mappedClient);
      } else {
        inactive.push(mappedClient);
      }
    }

    return {
      active,
      atRisk,
      inactive,
      summary: {
        totalClients: clients.length,
        activeCount: active.length,
        atRiskCount: atRisk.length,
        inactiveCount: inactive.length,
      },
    };
  }

  /**
   * Generate retention alerts for at-risk clients
   */
  async generateAlerts(): Promise<any[]> {
    const atRiskClients = await this.prisma.client.findMany({
      where: {
        OR: [
          { churnRiskLevel: 'alto' },
          { churnRiskLevel: 'critico' },
        ],
      },
    });

    const now = new Date();
    const alerts = [];

    for (const client of atRiskClients) {
      const daysSinceLastVisit = client.lastCheckIn
        ? Math.floor(
            (now.getTime() - client.lastCheckIn.getTime()) / (1000 * 60 * 60 * 24),
          )
        : null;

      // Only create alert if client hasn't been visited recently
      if (daysSinceLastVisit && daysSinceLastVisit >= 5) {
        const severity = client.churnRiskLevel === 'critico' ? 'critica' : 'accion_requerida';
        
        const alert = await this.prisma.retentionAlert.create({
          data: {
            clientId: client.id,
            clientName: client.name,
            type: 'ausencia_prolongada',
            severity,
            description: `No ha asistido en ${daysSinceLastVisit} días. Promedio histórico: ${client.averageCheckInsPerWeek}x/semana`,
            daysSinceLastVisit,
            recommendedAction: this.generateRecommendedAction(client, daysSinceLastVisit),
            status: 'pendiente',
          },
        });
        
        alerts.push(alert);
      }
    }

    return alerts;
  }

  /**
   * Get active alerts
   */
  async getAlerts(filters?: { severity?: string; status?: string }): Promise<any[]> {
    const where: any = {};

    if (filters?.severity) {
      where.severity = filters.severity;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    return this.prisma.retentionAlert.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Resolve an alert
   */
  async resolveAlert(alertId: number, notes?: string): Promise<any> {
    return this.prisma.retentionAlert.update({
      where: { id: alertId },
      data: {
        status: 'resuelta',
        resolvedAt: new Date(),
        notes,
      },
    });
  }

  /**
   * Recalculate and update client statuses based on attendance
   * This is the core business logic for retention tracking
   */
  async recalculateStatus(): Promise<RecalculateRetentionResponseDto> {
    const atRiskDays = this.appConfig.retentionAtRiskDays;
    const inactiveDays = this.appConfig.retentionInactiveDays;
    const now = new Date();

    const clients = await this.prisma.client.findMany();

    let updatedCount = 0;

    for (const client of clients) {
      let newStatus: string = 'ACTIVE';

      if (!client.lastCheckIn) {
        // No attendance recorded - mark as inactive
        newStatus = 'INACTIVE';
      } else {
        const daysSinceAttendance = Math.floor(
          (now.getTime() - client.lastCheckIn.getTime()) /
            (1000 * 60 * 60 * 24),
        );

        if (daysSinceAttendance >= inactiveDays) {
          newStatus = 'INACTIVE';
        } else if (daysSinceAttendance >= atRiskDays) {
          newStatus = 'AT_RISK';
        } else {
          newStatus = 'ACTIVE';
        }
      }

      // Only update if status changed
      if (client.status !== newStatus) {
        await this.prisma.client.update({
          where: { id: client.id },
          data: { status: newStatus },
        });

        updatedCount++;
        this.logger.log(
          `Client ${client.id} (${client.name}) status updated from ${client.status} to ${newStatus}`,
        );
      }
    }

    this.logger.log(
      `Retention status recalculation completed. ${updatedCount} clients updated.`,
    );

    return {
      message: 'Retention status recalculation completed successfully',
      updatedCount,
      timestamp: new Date(),
    };
  }

  /**
   * Helper method to calculate client status based on business rules
   */
  private calculateClientStatus(client: any): string {
    const atRiskDays = this.appConfig.retentionAtRiskDays;
    const inactiveDays = this.appConfig.retentionInactiveDays;
    const now = new Date();

    if (!client.lastCheckIn) {
      return 'INACTIVE';
    }

    const daysSinceAttendance = Math.floor(
      (now.getTime() - client.lastCheckIn.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysSinceAttendance >= inactiveDays) {
      return 'INACTIVE';
    } else if (daysSinceAttendance >= atRiskDays) {
      return 'AT_RISK';
    } else {
      return 'ACTIVE';
    }
  }

  /**
   * Generate recommended action based on client profile
   */
  private generateRecommendedAction(client: any, daysSinceLastVisit: number): string {
    const actions = [];

    if (client.assignedTrainer) {
      actions.push(`Llamada urgente de su ${client.assignedTrainer}`);
    }

    if (daysSinceLastVisit > 14) {
      actions.push('Intentar contactar urgentemente');
      actions.push('Ofrecer 1 semana gratis + cambio de horario');
    } else if (daysSinceLastVisit > 7) {
      actions.push('Ofrecer sesión gratuita de re-engagement');
    }

    if (client.membershipType === 'premium' || client.membershipType === 'vip') {
      actions.push('Cliente de alto valor - priorizar contacto');
    }

    return actions.join('. ') || 'Contactar para verificar satisfacción';
  }
}
