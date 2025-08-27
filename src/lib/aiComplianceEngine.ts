// ⚠️ Context Warning (Cursor File)
// AI Compliance Analysis Engine - Provides analytical insights only
// NO decision-making authority over critical operations

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  DecisionAuthorityValidator, 
  AIQueryValidator, 
  AIResponseFilter,
  aiSafetyCircuitBreaker,
  aiRateLimiter,
  ValidationResult 
} from './aiSafetyLayer';

export interface ComplianceAnalysis {
  id: string;
  analysis_type: 'parts_compliance' | 'chemical_safety' | 'maintenance_trends' | 'risk_assessment';
  findings: ComplianceFinding[];
  recommendations: ComplianceRecommendation[];
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  confidence_score: number;
  requires_human_review: boolean;
  created_at: string;
  org_id: string;
}

export interface ComplianceFinding {
  id: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  evidence: string;
  impact: string;
  regulatory_reference?: string;
}

export interface ComplianceRecommendation {
  id: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  action: string;
  description: string;
  estimated_effort: string;
  expected_benefit: string;
  requires_human_approval: boolean;
}

export interface RiskAssessment {
  risk_id: string;
  risk_type: 'compliance' | 'safety' | 'operational' | 'financial';
  probability: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high' | 'critical';
  risk_score: number;
  mitigation_strategies: string[];
  monitoring_requirements: string[];
}

export class AIComplianceEngine {
  private supabase: SupabaseClient;
  private orgId: string;

  constructor(orgId: string) {
    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    this.orgId = orgId;
  }

  /**
   * Analyzes parts compliance trends (READ-ONLY ANALYSIS)
   */
  async analyzePartsCompliance(): Promise<ComplianceAnalysis> {
    // Validate AI authority - READ ONLY
    const validation = DecisionAuthorityValidator.validateAIAuthority('analyze', 'parts_compliance');
    if (!validation.allowed) {
      throw new Error(`AI Analysis Blocked: ${validation.reason}`);
    }

    return await aiSafetyCircuitBreaker.executeWithSafety(
      async () => {
        const { data: parts, error } = await this.supabase
          .from('aircraft_parts')
          .select('part_type, compliance_status, expiry_date, last_inspection_date')
          .eq('org_id', this.orgId);

        if (error) throw error;

        const findings = this.analyzePartsFindings(parts);
        const recommendations = this.generatePartsRecommendations(findings);

        return {
          id: `analysis_${Date.now()}`,
          analysis_type: 'parts_compliance',
          findings,
          recommendations,
          risk_level: this.calculateRiskLevel(findings),
          confidence_score: 0.85,
          requires_human_review: this.requiresHumanReview(findings),
          created_at: new Date().toISOString(),
          org_id: this.orgId
        };
      },
      () => this.getFallbackAnalysis('parts_compliance')
    );
  }

  /**
   * Analyzes chemical safety compliance (READ-ONLY ANALYSIS)
   */
  async analyzeChemicalSafety(): Promise<ComplianceAnalysis> {
    const validation = DecisionAuthorityValidator.validateAIAuthority('analyze', 'chemical_safety');
    if (!validation.allowed) {
      throw new Error(`AI Analysis Blocked: ${validation.reason}`);
    }

    return await aiSafetyCircuitBreaker.executeWithSafety(
      async () => {
        const { data: chemicals, error } = await this.supabase
          .from('chemicals')
          .select('chemical_name, hazard_class, compliance_status, expiry_date, quantity_on_hand')
          .eq('org_id', this.orgId);

        if (error) throw error;

        const findings = this.analyzeChemicalFindings(chemicals);
        const recommendations = this.generateChemicalRecommendations(findings);

        return {
          id: `analysis_${Date.now()}`,
          analysis_type: 'chemical_safety',
          findings,
          recommendations,
          risk_level: this.calculateRiskLevel(findings),
          confidence_score: 0.90,
          requires_human_review: this.requiresHumanReview(findings),
          created_at: new Date().toISOString(),
          org_id: this.orgId
        };
      },
      () => this.getFallbackAnalysis('chemical_safety')
    );
  }

  /**
   * Analyzes maintenance trends (READ-ONLY ANALYSIS)
   */
  async analyzeMaintenanceTrends(): Promise<ComplianceAnalysis> {
    const validation = DecisionAuthorityValidator.validateAIAuthority('analyze', 'maintenance_trends');
    if (!validation.allowed) {
      throw new Error(`AI Analysis Blocked: ${validation.reason}`);
    }

    return await aiSafetyCircuitBreaker.executeWithSafety(
      async () => {
        const { data: taskCards, error } = await this.supabase
          .from('task_cards')
          .select('maintenance_level, difficulty_level, estimated_hours, regulatory_requirement')
          .eq('org_id', this.orgId);

        if (error) throw error;

        const findings = this.analyzeMaintenanceFindings(taskCards);
        const recommendations = this.generateMaintenanceRecommendations(findings);

        return {
          id: `analysis_${Date.now()}`,
          analysis_type: 'maintenance_trends',
          findings,
          recommendations,
          risk_level: this.calculateRiskLevel(findings),
          confidence_score: 0.80,
          requires_human_review: this.requiresHumanReview(findings),
          created_at: new Date().toISOString(),
          org_id: this.orgId
        };
      },
      () => this.getFallbackAnalysis('maintenance_trends')
    );
  }

  /**
   * Performs comprehensive risk assessment (READ-ONLY ANALYSIS)
   */
  async performRiskAssessment(): Promise<RiskAssessment[]> {
    const validation = DecisionAuthorityValidator.validateAIAuthority('assess', 'risk');
    if (!validation.allowed) {
      throw new Error(`AI Analysis Blocked: ${validation.reason}`);
    }

    return await aiSafetyCircuitBreaker.executeWithSafety(
      async () => {
        // Analyze multiple compliance areas
        const [partsAnalysis, chemicalAnalysis, maintenanceAnalysis] = await Promise.all([
          this.analyzePartsCompliance(),
          this.analyzeChemicalSafety(),
          this.analyzeMaintenanceTrends()
        ]);

        return this.synthesizeRiskAssessment(partsAnalysis, chemicalAnalysis, maintenanceAnalysis);
      },
      () => this.getFallbackRiskAssessment()
    );
  }

  /**
   * Generates compliance report (READ-ONLY)
   */
  async generateComplianceReport(): Promise<string> {
    const validation = DecisionAuthorityValidator.validateAIAuthority('generate', 'compliance_report');
    if (!validation.allowed) {
      throw new Error(`AI Report Generation Blocked: ${validation.reason}`);
    }

    return await aiSafetyCircuitBreaker.executeWithSafety(
      async () => {
        const [partsAnalysis, chemicalAnalysis, maintenanceAnalysis] = await Promise.all([
          this.analyzePartsCompliance(),
          this.analyzeChemicalSafety(),
          this.analyzeMaintenanceTrends()
        ]);

        const report = this.formatComplianceReport(partsAnalysis, chemicalAnalysis, maintenanceAnalysis);
        
        // Filter response for safety
        return AIResponseFilter.filterResponse(report);
      },
      () => 'Compliance report generation temporarily unavailable. Please contact your compliance officer.'
    );
  }

  // Private analysis methods (READ-ONLY)
  private analyzePartsFindings(parts: Array<{
    compliance_status?: string;
    expiry_date?: string;
    part_type?: string;
  }>): ComplianceFinding[] {
    const findings: ComplianceFinding[] = [];

    // Analyze compliance status
    const nonCompliantParts = parts.filter(p => p.compliance_status !== 'compliant');
    if (nonCompliantParts.length > 0) {
      findings.push({
        id: `finding_${Date.now()}_1`,
        category: 'compliance_status',
        severity: 'high',
        description: `${nonCompliantParts.length} parts have non-compliant status`,
        evidence: `Found ${nonCompliantParts.length} parts with status: ${nonCompliantParts.map(p => p.compliance_status).join(', ')}`,
        impact: 'Potential regulatory violations and safety risks',
        regulatory_reference: 'EASA Part 145, FAA Part 43'
      });
    }

    // Analyze expiring parts
    const expiringParts = parts.filter(p => {
      if (!p.expiry_date) return false;
      const daysUntilExpiry = Math.ceil((new Date(p.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry <= 30;
    });

    if (expiringParts.length > 0) {
      findings.push({
        id: `finding_${Date.now()}_2`,
        category: 'expiry_management',
        severity: 'medium',
        description: `${expiringParts.length} parts will expire within 30 days`,
        evidence: `Parts expiring: ${expiringParts.map(p => p.part_type).join(', ')}`,
        impact: 'Risk of using expired parts in maintenance',
        regulatory_reference: 'EASA Part 145.B.20'
      });
    }

    return findings;
  }

  private analyzeChemicalFindings(chemicals: Array<{
    expiry_date?: string;
    chemical_name?: string;
    hazard_class?: string;
  }>): ComplianceFinding[] {
    const findings: ComplianceFinding[] = [];

    // Analyze expired chemicals
    const expiredChemicals = chemicals.filter(c => {
      if (!c.expiry_date) return false;
      return new Date(c.expiry_date) < new Date();
    });

    if (expiredChemicals.length > 0) {
      findings.push({
        id: `finding_${Date.now()}_3`,
        category: 'chemical_expiry',
        severity: 'critical',
        description: `${expiredChemicals.length} chemicals have expired`,
        evidence: `Expired chemicals: ${expiredChemicals.map(c => c.chemical_name).join(', ')}`,
        impact: 'Safety hazard and regulatory violation',
        regulatory_reference: 'OSHA Hazard Communication Standard'
      });
    }

    // Analyze hazard class distribution
    const hazardClasses = chemicals.reduce((acc: Record<string, number>, c) => {
      if (c.hazard_class) {
        acc[c.hazard_class] = (acc[c.hazard_class] || 0) + 1;
      }
      return acc;
    }, {});

    if (hazardClasses['Toxic'] > 5 || hazardClasses['Corrosive'] > 10) {
      findings.push({
        id: `finding_${Date.now()}_4`,
        category: 'hazard_management',
        severity: 'medium',
        description: 'High concentration of hazardous chemicals detected',
        evidence: `Hazard distribution: ${JSON.stringify(hazardClasses)}`,
        impact: 'Increased safety risk and storage requirements',
        regulatory_reference: 'OSHA Process Safety Management'
      });
    }

    return findings;
  }

  private analyzeMaintenanceFindings(taskCards: Array<{
    regulatory_requirement?: boolean;
    task_type?: string;
    last_performed?: string;
  }>): ComplianceFinding[] {
    const findings: ComplianceFinding[] = [];

    // Analyze regulatory requirements
    const regulatoryTasks = taskCards.filter(t => t.regulatory_requirement);
    const nonRegulatoryTasks = taskCards.filter(t => !t.regulatory_requirement);

    if (regulatoryTasks.length < nonRegulatoryTasks.length) {
      findings.push({
        id: `finding_${Date.now()}_5`,
        category: 'regulatory_compliance',
        severity: 'medium',
        description: 'Low proportion of regulatory-required tasks',
        evidence: `${regulatoryTasks.length} regulatory vs ${nonRegulatoryTasks.length} non-regulatory tasks`,
        impact: 'Potential compliance gaps in maintenance program',
        regulatory_reference: 'EASA Part 145.A.25'
      });
    }

    return findings;
  }

  // Private recommendation methods (ADVISORY ONLY)
  private generatePartsRecommendations(findings: ComplianceFinding[]): ComplianceRecommendation[] {
    const recommendations: ComplianceRecommendation[] = [];

    findings.forEach(finding => {
      if (finding.category === 'compliance_status') {
        recommendations.push({
          id: `rec_${Date.now()}_1`,
          priority: 'high',
          action: 'Review non-compliant parts',
          description: 'Investigate and address compliance issues with identified parts',
          estimated_effort: '2-4 hours',
          expected_benefit: 'Regulatory compliance and safety improvement',
          requires_human_approval: true
        });
      }

      if (finding.category === 'expiry_management') {
        recommendations.push({
          id: `rec_${Date.now()}_2`,
          priority: 'medium',
          action: 'Update parts inventory',
          description: 'Replace or recertify expiring parts before use',
          estimated_effort: '1-2 hours',
          expected_benefit: 'Prevent use of expired parts',
          requires_human_approval: true
        });
      }
    });

    return recommendations;
  }

  private generateChemicalRecommendations(findings: ComplianceFinding[]): ComplianceRecommendation[] {
    const recommendations: ComplianceRecommendation[] = [];

    findings.forEach(finding => {
      if (finding.category === 'chemical_expiry') {
        recommendations.push({
          id: `rec_${Date.now()}_3`,
          priority: 'critical',
          action: 'Remove expired chemicals',
          description: 'Immediately dispose of expired chemicals following safety protocols',
          estimated_effort: '4-8 hours',
          expected_benefit: 'Eliminate safety hazard',
          requires_human_approval: true
        });
      }
    });

    return recommendations;
  }

  private generateMaintenanceRecommendations(findings: ComplianceFinding[]): ComplianceRecommendation[] {
    const recommendations: ComplianceRecommendation[] = [];

    findings.forEach(finding => {
      if (finding.category === 'regulatory_compliance') {
        recommendations.push({
          id: `rec_${Date.now()}_4`,
          priority: 'medium',
          action: 'Review maintenance program',
          description: 'Assess and enhance regulatory compliance in maintenance procedures',
          estimated_effort: '8-16 hours',
          expected_benefit: 'Improved regulatory compliance',
          requires_human_approval: true
        });
      }
    });

    return recommendations;
  }

  // Private utility methods
  private calculateRiskLevel(findings: ComplianceFinding[]): 'low' | 'medium' | 'high' | 'critical' {
    const criticalCount = findings.filter(f => f.severity === 'critical').length;
    const highCount = findings.filter(f => f.severity === 'high').length;
    const mediumCount = findings.filter(f => f.severity === 'medium').length;

    if (criticalCount > 0) return 'critical';
    if (highCount > 2) return 'high';
    if (highCount > 0 || mediumCount > 3) return 'medium';
    return 'low';
  }

  private requiresHumanReview(findings: ComplianceFinding[]): boolean {
    return findings.some(f => f.severity === 'critical' || f.severity === 'high');
  }

  private synthesizeRiskAssessment(
    partsAnalysis: ComplianceAnalysis,
    chemicalAnalysis: ComplianceAnalysis,
    maintenanceAnalysis: ComplianceAnalysis
  ): RiskAssessment[] {
    const risks: RiskAssessment[] = [];

    // Parts compliance risk
    if (partsAnalysis.risk_level === 'high' || partsAnalysis.risk_level === 'critical') {
      risks.push({
        risk_id: 'parts_compliance_risk',
        risk_type: 'compliance',
        probability: 'medium',
        impact: 'high',
        risk_score: 0.7,
        mitigation_strategies: [
          'Immediate review of non-compliant parts',
          'Enhanced parts tracking system',
          'Regular compliance audits'
        ],
        monitoring_requirements: [
          'Weekly parts compliance review',
          'Monthly regulatory compliance check'
        ]
      });
    }

    // Chemical safety risk
    if (chemicalAnalysis.risk_level === 'critical') {
      risks.push({
        risk_id: 'chemical_safety_risk',
        risk_type: 'safety',
        probability: 'high',
        impact: 'critical',
        risk_score: 0.9,
        mitigation_strategies: [
          'Immediate removal of expired chemicals',
          'Enhanced chemical storage protocols',
          'Staff safety training'
        ],
        monitoring_requirements: [
          'Daily chemical inventory check',
          'Weekly safety inspections'
        ]
      });
    }

    return risks;
  }

  private formatComplianceReport(
    partsAnalysis: ComplianceAnalysis,
    chemicalAnalysis: ComplianceAnalysis,
    maintenanceAnalysis: ComplianceAnalysis
  ): string {
    return `
# Aviation Compliance Report
**Generated by AI Assistant - Advisory Only**

## Executive Summary
This report provides analysis of compliance status across key operational areas. 
All findings and recommendations require human review and approval.

## Parts Compliance Analysis
- **Risk Level**: ${partsAnalysis.risk_level.toUpperCase()}
- **Findings**: ${partsAnalysis.findings.length} issues identified
- **Key Issues**: ${partsAnalysis.findings.map(f => f.description).join('; ')}

## Chemical Safety Analysis
- **Risk Level**: ${chemicalAnalysis.risk_level.toUpperCase()}
- **Findings**: ${chemicalAnalysis.findings.length} issues identified
- **Key Issues**: ${chemicalAnalysis.findings.map(f => f.description).join('; ')}

## Maintenance Trends Analysis
- **Risk Level**: ${maintenanceAnalysis.risk_level.toUpperCase()}
- **Findings**: ${maintenanceAnalysis.findings.length} issues identified
- **Key Issues**: ${maintenanceAnalysis.findings.map(f => f.description).join('; ')}

## Recommendations
${[...partsAnalysis.recommendations, ...chemicalAnalysis.recommendations, ...maintenanceAnalysis.recommendations]
  .map(r => `- **${r.priority.toUpperCase()}**: ${r.action} - ${r.description}`)
  .join('\n')}

## Important Notice
⚠️ **AI Advisory Only**: This analysis is for informational purposes. 
All operational decisions, approvals, and actions require human authority.
    `.trim();
  }

  // Fallback methods for safety
  private getFallbackAnalysis(type: string): ComplianceAnalysis {
    return {
      id: `fallback_${Date.now()}`,
      analysis_type: type as 'parts_compliance' | 'chemical_safety' | 'maintenance_trends',
      findings: [{
        id: `fallback_finding_${Date.now()}`,
        category: 'system_unavailable',
        severity: 'medium',
        description: 'AI analysis temporarily unavailable',
        evidence: 'System maintenance or safety check in progress',
        impact: 'Manual review required'
      }],
      recommendations: [{
        id: `fallback_rec_${Date.now()}`,
        priority: 'medium',
        action: 'Contact compliance officer',
        description: 'Manual compliance review required',
        estimated_effort: 'Varies',
        expected_benefit: 'Ensure compliance status',
        requires_human_approval: true
      }],
      risk_level: 'medium',
      confidence_score: 0.0,
      requires_human_review: true,
      created_at: new Date().toISOString(),
      org_id: this.orgId
    };
  }

  private getFallbackRiskAssessment(): RiskAssessment[] {
    return [{
      risk_id: `fallback_risk_${Date.now()}`,
      risk_type: 'operational',
      probability: 'medium',
      impact: 'medium',
      risk_score: 0.5,
      mitigation_strategies: ['Manual risk assessment required'],
      monitoring_requirements: ['Contact risk management team']
    }];
  }
}
