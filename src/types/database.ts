// =====================================================
// NEXUS AVIATION COMPLIANCE PLATFORM
// Database Type Definitions
// =====================================================

// =====================================================
// CORE ORGANIZATION & USER MANAGEMENT
// =====================================================

export interface Organization {
  id: string;
  name: string;
  type: 'mro' | 'airline' | 'regulator' | 'supplier' | 'manufacturer';
  registration_number?: string;
  country?: string;
  regulatory_authorities?: string[];
  compliance_rating?: number;
  status: 'active' | 'suspended' | 'inactive';
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  organization_id: string;
  role: 'admin' | 'manager' | 'technician' | 'inspector' | 'auditor' | 'viewer';
  first_name?: string;
  last_name?: string;
  full_name?: string; // Add this for dashboard compatibility
  employee_id?: string;
  certifications?: string[];
  training_expiry?: string;
  status: 'active' | 'inactive' | 'suspended';
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface UserSession {
  id: string;
  user_id: string;
  session_token: string;
  expires_at: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

// =====================================================
// REGULATORY COMPLIANCE FRAMEWORK
// =====================================================

export interface RegulatoryAuthority {
  id: string;
  code: string;
  name: string;
  country?: string;
  website?: string;
  contact_info?: Record<string, unknown>;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface ComplianceRequirement {
  id: string;
  authority_id: string;
  requirement_code: string;
  title: string;
  description?: string;
  category?: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  effective_date?: string;
  expiry_date?: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface OrganizationCompliance {
  id: string;
  organization_id: string;
  requirement_id: string;
  compliance_status: 'compliant' | 'non_compliant' | 'pending' | 'under_review';
  evidence_documentation?: string[];
  last_assessment_date?: string;
  next_assessment_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// AIRCRAFT & EQUIPMENT MANAGEMENT
// =====================================================

export interface Aircraft {
  id: string;
  organization_id: string;
  registration: string;
  type: string;
  manufacturer?: string;
  serial_number?: string;
  year_manufactured?: number;
  total_flight_hours: number;
  total_cycles: number;
  status: 'active' | 'maintenance' | 'grounded' | 'retired';
  last_inspection_date?: string;
  next_inspection_date?: string;
  airworthiness_status: 'airworthy' | 'unairworthy' | 'conditional';
  created_at: string;
  updated_at: string;
}

export interface AircraftMaintenance {
  id: string;
  aircraft_id: string;
  maintenance_type: 'scheduled' | 'unscheduled' | 'inspection' | 'modification';
  description: string;
  performed_by: string;
  start_date?: string;
  completion_date?: string;
  flight_hours_before?: number;
  cycles_before?: number;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  compliance_notes?: string;
  created_at: string;
}

// =====================================================
// WORK ORDERS & MAINTENANCE
// =====================================================

export interface WorkOrder {
  id: string;
  organization_id: string;
  aircraft_id?: string;
  work_order_number: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
  assigned_to?: string;
  requested_by?: string;
  due_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  compliance_required: boolean;
  regulatory_references?: string[];
  created_at: string;
  updated_at: string;
}

export interface WorkOrderTask {
  id: string;
  work_order_id: string;
  task_number: number;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  assigned_to?: string;
  estimated_hours?: number;
  actual_hours?: number;
  start_time?: string;
  completion_time?: string;
  compliance_checklist?: string[];
  created_at: string;
}

// =====================================================
// PARTS & INVENTORY MANAGEMENT
// =====================================================

export interface Part {
  id: string;
  organization_id: string;
  part_number: string;
  description: string;
  manufacturer?: string;
  part_type?: 'consumable' | 'rotable' | 'expendable';
  unit_cost?: number;
  min_stock_level: number;
  current_stock: number;
  location?: string;
  shelf_life_months?: number;
  certification_required: boolean;
  status: 'active' | 'inactive' | 'discontinued';
  created_at: string;
  updated_at: string;
}

export interface PartCompliance {
  id: string;
  part_id: string;
  certification_type?: string;
  certification_number?: string;
  issued_by?: string;
  issue_date?: string;
  expiry_date?: string;
  status: 'valid' | 'expired' | 'suspended';
  notes?: string;
  created_at: string;
}

// =====================================================
// INSPECTIONS & AUDITS
// =====================================================

export interface Inspection {
  id: string;
  organization_id: string;
  aircraft_id?: string;
  inspection_type: 'preflight' | 'postflight' | 'daily' | 'weekly' | 'monthly' | 'annual';
  inspector_id: string;
  inspection_date: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'failed';
  findings?: string[];
  compliance_status: 'compliant' | 'non_compliant' | 'conditional';
  corrective_actions?: string[];
  next_inspection_date?: string;
  created_at: string;
}

export interface Audit {
  id: string;
  organization_id: string;
  audit_type: 'internal' | 'external' | 'regulatory' | 'supplier';
  auditor_id: string;
  audit_date: string;
  scope?: string;
  findings?: string[];
  compliance_score?: number;
  status: 'planned' | 'in_progress' | 'completed' | 'follow_up';
  follow_up_date?: string;
  created_at: string;
}

// =====================================================
// TRAINING & COMPETENCY
// =====================================================

export interface TrainingProgram {
  id: string;
  organization_id: string;
  program_name: string;
  description?: string;
  duration_hours?: number;
  certification_required: boolean;
  regulatory_authority?: string;
  validity_months?: number;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface UserTraining {
  id: string;
  user_id: string;
  program_id: string;
  completion_date?: string;
  expiry_date?: string;
  certification_number?: string;
  status: 'enrolled' | 'in_progress' | 'completed' | 'expired';
  score?: number;
  notes?: string;
  created_at: string;
}

// =====================================================
// DOCUMENT MANAGEMENT
// =====================================================

export interface DocumentCategory {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  parent_category_id?: string;
  compliance_required: boolean;
  retention_period_months?: number;
  created_at: string;
}

export interface Document {
  id: string;
  organization_id: string;
  category_id: string;
  title: string;
  document_type?: 'manual' | 'procedure' | 'checklist' | 'form';
  version?: string;
  file_path?: string;
  file_size?: number;
  mime_type?: string;
  status: 'draft' | 'review' | 'approved' | 'obsolete';
  approved_by?: string;
  approval_date?: string;
  effective_date?: string;
  expiry_date?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

// =====================================================
// COMPLIANCE MONITORING & REPORTING
// =====================================================

export interface ComplianceEvent {
  id: string;
  organization_id: string;
  event_type: 'violation' | 'near_miss' | 'incident' | 'finding' | 'corrective_action';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description?: string;
  affected_areas?: string[];
  regulatory_authorities?: string[];
  reported_by: string;
  assigned_to?: string;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  due_date?: string;
  resolution_date?: string;
  created_at: string;
  updated_at: string;
}

export interface ComplianceMetric {
  id: string;
  organization_id: string;
  metric_name: string;
  metric_value?: number;
  metric_unit?: string;
  measurement_date: string;
  target_value?: number;
  threshold_min?: number;
  threshold_max?: number;
  status: 'normal' | 'warning' | 'critical';
  created_at: string;
}

// Dashboard-specific ComplianceMetric interface
export interface DashboardComplianceMetric {
  id: string;
  metric_type: 'work_orders' | 'tools' | 'training' | 'safety' | 'quality' | 'licenses';
  current_value: number;
  target_value: number;
  status: 'compliant' | 'warning' | 'critical' | 'expired';
  last_updated: string;
  org_id: string;
}

// Live compliance monitoring interfaces
export interface LiveComplianceMetric {
  id: string;
  metric_type: 'work_orders' | 'tools' | 'training' | 'safety' | 'quality' | 'licenses';
  current_value: number;
  target_value: number;
  status: 'compliant' | 'warning' | 'critical' | 'expired';
  last_updated: string;
  trend: 'improving' | 'stable' | 'declining';
  org_id: string;
}

export interface LiveAlert {
  id: string;
  alert_type: 'compliance_breach' | 'deadline_approaching' | 'quality_issue' | 'safety_concern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  affected_items: string[];
  timestamp: string;
  acknowledged: boolean; // Add this property
  org_id: string;
}

export interface ComplianceTrend {
  id: string;
  date: string; // Add this property for backward compatibility
  overall_score: number;
  work_orders_score: number;
  tools_score: number;
  training_score: number;
  safety_score: number;
  quality_score: number;
  licenses_score: number;
  trend_direction: 'improving' | 'stable' | 'declining';
  last_updated: string;
  org_id: string;
}

// GitHub webhook payload interface
export interface GitHubWebhookPayload {
  ref?: string;
  repository?: {
    name?: string;
    owner?: {
      login?: string;
    };
    html_url?: string;
  };
  [key: string]: unknown;
}

// =====================================================
// AUDIT TRAIL & LOGGING
// =====================================================

export interface AuditTrail {
  id: string;
  table_name: string;
  record_id: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  user_id?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  timestamp: string;
}

export interface SystemLog {
  id: string;
  level: 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  context?: Record<string, unknown>;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  timestamp: string;
}

// =====================================================
// SCHEMA VERSION TRACKING
// =====================================================

export interface SchemaVersion {
  version: string;
  applied_at: string;
  description?: string;
}

// =====================================================
// RELATIONSHIP TYPES
// =====================================================

export interface OrganizationWithUsers extends Organization {
  users: User[];
}

export interface AircraftWithMaintenance extends Aircraft {
  maintenance_history: AircraftMaintenance[];
  inspections: Inspection[];
}

export interface WorkOrderWithTasks extends WorkOrder {
  tasks: WorkOrderTask[];
}

export interface PartWithCompliance extends Part {
  compliance_records: PartCompliance[];
}

export interface UserWithTraining extends User {
  training_records: UserTraining[];
}

export interface Tool {
  id: string;
  tool_number: string;
  name: string;
  status: string;
  location: string;
  category: string;
  next_calibration_date: string;
  last_calibration_date: string;
  calibration_due: boolean;
  assigned_to?: string;
  assigned_date?: string;
  return_date?: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// DATABASE TABLES ENUM
// =====================================================

export type DatabaseTable = 
  | 'organizations'
  | 'users'
  | 'aircraft'
  | 'work_orders'
  | 'parts'
  | 'inspections'
  | 'compliance_events'
  | 'documents'
  | 'audit_trail';

// =====================================================
// COMMON TYPES
// =====================================================

export type Status = 'active' | 'inactive' | 'suspended';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FilterParams {
  search?: string;
  status?: string;
  priority?: string;
  severity?: string;
  date_from?: string;
  date_to?: string;
  organization_id?: string;
  user_id?: string;
}

export interface SortParams {
  field: string;
  direction: 'asc' | 'desc';
}

// =====================================================
// API RESPONSE TYPES
// =====================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// =====================================================
// REAL-TIME SUBSCRIPTION TYPES
// =====================================================

export interface RealtimeSubscription {
  id: string;
  table: DatabaseTable;
  event: 'INSERT' | 'UPDATE' | 'DELETE';
  filter?: string;
}

export interface RealtimePayload<T> {
  commit_timestamp: string;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  schema: string;
  table: string;
  record: T;
  oldRecord?: T;
}

// =====================================================
// EXPORT ALL TYPES
// =====================================================

// All interfaces are already exported above with 'export interface'
// No need for duplicate export type declarations
