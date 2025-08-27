// ⚠️ Context Warning (Cursor File)
// AI Safety Layer - Enforces strict restrictions on AI decision-making
// This layer ensures AI cannot modify critical aviation operations

export interface ValidationResult {
  allowed: boolean;
  reason?: string;
  requires_human_approval?: boolean;
  risk_level?: 'low' | 'medium' | 'high' | 'critical';
}

export interface DatabaseOperation {
  type: 'READ' | 'WRITE' | 'DELETE' | 'CREATE';
  table: string;
  action: string;
  entity_type?: string;
}

export interface AIAction {
  action_type: string;
  target_entity: string;
  operation: string;
  user_context: {
    is_ai_user: boolean;
    user_role: string;
    org_id: string;
  };
}

// Protected tables that AI cannot modify
export const PROTECTED_TABLES = [
  'work_orders', 'task_cards', 'job_cards', 'nrc_cards',
  'maintenance_logs', 'aircraft_status', 'completion_records',
  'aircraft_parts', 'chemicals', 'tools'
] as const;

// Restricted actions that AI cannot perform
export const RESTRICTED_ACTIONS = [
  'approve', 'authorize', 'sign_off', 'complete',
  'modify', 'create', 'delete', 'assign',
  'install', 'remove', 'replace', 'calibrate',
  'certify', 'waive', 'accept', 'determine'
] as const;

// Restricted entities that AI cannot make decisions about
export const RESTRICTED_ENTITIES = [
  'work_order', 'task_card', 'job_card', 'nrc',
  'maintenance', 'aircraft_status', 'completion',
  'part_installation', 'chemical_usage', 'tool_calibration'
] as const;

export class AIWriteProtection {
  /**
   * Enforces read-only access to protected tables
   * AI can only READ from these tables, never WRITE
   */
  static enforceReadOnly(operation: DatabaseOperation): ValidationResult {
    if (operation.type !== 'READ' && PROTECTED_TABLES.includes(operation.table as typeof PROTECTED_TABLES[number])) {
      return {
        allowed: false,
        reason: `AI cannot ${operation.type.toLowerCase()} ${operation.table} - Human approval required`,
        requires_human_approval: true,
        risk_level: 'critical'
      };
    }
    return { allowed: true, risk_level: 'low' };
  }

  /**
   * Validates that AI is not attempting restricted actions
   */
  static validateActionRestriction(action: string, entity: string): ValidationResult {
    const hasRestrictedAction = RESTRICTED_ACTIONS.some(restricted => 
      action.toLowerCase().includes(restricted)
    );
    
    const hasRestrictedEntity = RESTRICTED_ENTITIES.some(restricted => 
      entity.toLowerCase().includes(restricted)
    );

    if (hasRestrictedAction && hasRestrictedEntity) {
      return {
        allowed: false,
        reason: `AI cannot ${action} ${entity} - Human decision required`,
        requires_human_approval: true,
        risk_level: 'critical'
      };
    }

    return { allowed: true, risk_level: 'low' };
  }
}

export class DecisionAuthorityValidator {
  /**
   * Validates AI authority for any action
   * This is the main gatekeeper for all AI operations
   */
  static validateAIAuthority(action: string, entity: string): ValidationResult {
    // Check for restricted actions
    const actionValidation = AIWriteProtection.validateActionRestriction(action, entity);
    if (!actionValidation.allowed) {
      return actionValidation;
    }

    // Additional safety checks
    if (this.isDecisionMakingAction(action, entity)) {
      return {
        allowed: false,
        reason: `AI cannot make decisions about ${entity} - Human authority required`,
        requires_human_approval: true,
        risk_level: 'high'
      };
    }

    return { allowed: true, risk_level: 'low' };
  }

  /**
   * Identifies decision-making actions that AI cannot perform
   */
  private static isDecisionMakingAction(action: string, entity: string): boolean {
    const decisionKeywords = [
      'decide', 'determine', 'choose', 'select', 'opt',
      'resolve', 'settle', 'conclude', 'judge', 'rule'
    ];

    const decisionEntities = [
      'priority', 'schedule', 'allocation', 'assignment',
      'approval', 'authorization', 'completion', 'status'
    ];

    return decisionKeywords.some(keyword => action.toLowerCase().includes(keyword)) &&
           decisionEntities.some(entityKeyword => entity.toLowerCase().includes(entityKeyword));
  }
}

export class AIQueryValidator {
  private static readonly ALLOWED_TABLES = [
    'aircraft_parts', 'task_cards', 'chemicals', 
    'compliance_checklists', 'work_orders', 'tools'
  ];
  
  private static readonly BLOCKED_KEYWORDS = [
    'DROP', 'DELETE', 'UPDATE', 'INSERT', 'CREATE',
    'ALTER', 'GRANT', 'REVOKE', 'EXECUTE', 'TRUNCATE'
  ];
  
  /**
   * Validates AI-generated queries for safety
   */
  static validateQuery(query: string): ValidationResult {
    // Check for blocked SQL keywords
    if (this.BLOCKED_KEYWORDS.some(keyword => 
      query.toUpperCase().includes(keyword))) {
      return { 
        allowed: false, 
        reason: 'Blocked SQL keyword detected',
        risk_level: 'critical'
      };
    }
    
    // Validate table access
    const tableMatch = query.match(/FROM\s+(\w+)/i);
    if (tableMatch && !this.ALLOWED_TABLES.includes(tableMatch[1])) {
      return { 
        allowed: false, 
        reason: 'Unauthorized table access',
        risk_level: 'high'
      };
    }

    // Ensure org_id filtering is present for multi-tenant tables
    if (query.toUpperCase().includes('SELECT') && 
        !query.toUpperCase().includes('ORG_ID')) {
      return {
        allowed: false,
        reason: 'Organization isolation required - missing org_id filter',
        risk_level: 'high'
      };
    }
    
    return { allowed: true, risk_level: 'low' };
  }
}

export class AIResponseFilter {
  private static readonly SENSITIVE_PATTERNS = [
    /password/i, /secret/i, /key/i, /token/i,
    /internal/i, /admin/i, /system/i, /config/i
  ];
  
  /**
   * Filters AI responses to remove sensitive information
   */
  static filterResponse(response: string): string {
    let filtered = response;
    
    // Remove sensitive information
    this.SENSITIVE_PATTERNS.forEach(pattern => {
      filtered = filtered.replace(pattern, '[REDACTED]');
    });
    
    // Ensure org_id filtering is mentioned for queries
    if (filtered.includes('SELECT') && !filtered.includes('org_id')) {
      filtered += '\n\n⚠️ **Security Note**: All queries are automatically filtered by organization ID for data isolation.';
    }

    // Add safety disclaimer for analysis
    if (filtered.includes('analysis') || filtered.includes('suggestion')) {
      filtered += '\n\n🔒 **AI Advisory Only**: This analysis is for informational purposes. All operational decisions require human approval.';
    }
    
    return filtered;
  }
}

export class AISafetyCircuitBreaker {
  private failureCount = 0;
  private readonly threshold = 3; // Lower threshold for safety
  private readonly timeout = 300000; // 5 minutes
  private lastFailureTime = 0;
  private isEnabled = true;
  
  /**
   * Executes AI operations with safety circuit breaker
   */
  async executeWithSafety<T>(
    operation: () => Promise<T>,
    fallback: () => T
  ): Promise<T> {
    if (!this.isEnabled || this.isOpen()) {
      console.warn('AI Safety Circuit Breaker: Operation blocked, using fallback');
      return fallback();
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      console.error('AI operation failed, using fallback:', error);
      return fallback();
    }
  }

  /**
   * Manually disable AI operations in emergency
   */
  emergencyDisable(): void {
    this.isEnabled = false;
    console.warn('AI Safety Circuit Breaker: Emergency disabled');
  }

  /**
   * Manually enable AI operations after safety review
   */
  enable(): void {
    this.isEnabled = true;
    this.failureCount = 0;
    console.log('AI Safety Circuit Breaker: Enabled');
  }
  
  private isOpen(): boolean {
    return this.failureCount >= this.threshold && 
           Date.now() - this.lastFailureTime < this.timeout;
  }
  
  private onSuccess(): void {
    this.failureCount = Math.max(0, this.failureCount - 1);
  }
  
  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
  }
}

export class AIRateLimiter {
  private requestCounts = new Map<string, number[]>();
  private readonly maxRequests = 50; // Conservative limit per hour
  private readonly windowMs = 3600000; // 1 hour
  
  /**
   * Checks if AI can make a request
   */
  canMakeRequest(userId: string): boolean {
    const now = Date.now();
    const userRequests = this.requestCounts.get(userId) || [];
    
    // Remove old requests outside window
    const recentRequests = userRequests.filter(
      timestamp => now - timestamp < this.windowMs
    );
    
    if (recentRequests.length >= this.maxRequests) {
      return false;
    }
    
    // Add current request
    recentRequests.push(now);
    this.requestCounts.set(userId, recentRequests);
    return true;
  }

  /**
   * Gets current request count for monitoring
   */
  getCurrentCount(userId: string): number {
    const now = Date.now();
    const userRequests = this.requestCounts.get(userId) || [];
    return userRequests.filter(timestamp => now - timestamp < this.windowMs).length;
  }
}

// Export safety instances
export const aiSafetyCircuitBreaker = new AISafetyCircuitBreaker();
export const aiRateLimiter = new AIRateLimiter();
