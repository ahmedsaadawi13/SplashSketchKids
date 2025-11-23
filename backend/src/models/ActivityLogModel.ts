import { query } from '../config/db';
import { ActivityAction, EntityType } from '@splashsketch/shared';

export class ActivityLogModel {
  static async log(
    tenantId: number,
    entityType: EntityType,
    entityId: number,
    action: ActivityAction,
    description: string,
    userId?: number,
    childId?: number,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await query(
      `INSERT INTO activity_logs (tenant_id, user_id, child_id, entity_type, entity_id, action, description, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [tenantId, userId, childId, entityType, entityId, action, description, ipAddress, userAgent]
    );
  }

  static async getByTenant(
    tenantId: number,
    limit: number = 100,
    offset: number = 0
  ): Promise<any[]> {
    const result = await query(
      `SELECT * FROM activity_logs
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, limit, offset]
    );
    return result.rows;
  }

  static async getByChild(
    childId: number,
    tenantId: number,
    limit: number = 50
  ): Promise<any[]> {
    const result = await query(
      `SELECT * FROM activity_logs
       WHERE child_id = $1 AND tenant_id = $2
       ORDER BY created_at DESC
       LIMIT $3`,
      [childId, tenantId, limit]
    );
    return result.rows;
  }
}
