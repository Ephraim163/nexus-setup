// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AIComplianceEngine, ComplianceAnalysis, RiskAssessment } from '@/lib/aiComplianceEngine';
import { 
  DecisionAuthorityValidator, 
  aiSafetyCircuitBreaker,
  aiRateLimiter 
} from '@/lib/aiSafetyLayer';

interface AIAssistantState {
  isAnalyzing: boolean;
  currentAnalysis: ComplianceAnalysis | null;
  riskAssessment: RiskAssessment[] | null;
  complianceReport: string | null;
  error: string | null;
  safetyStatus: 'enabled' | 'disabled' | 'circuit_open';
}

const AIComplianceAssistant: React.FC = () => {
  const [state, setState] = useState<AIAssistantState>({
    isAnalyzing: false,
    currentAnalysis: null,
    riskAssessment: null,
    complianceReport: null,
    error: null,
    safetyStatus: 'enabled'
  });

  const [selectedAnalysis] = useState<string>('parts');
  const [userInput, setUserInput] = useState<string>('');
  const [orgId] = useState<string>('demo');

  // Initialize AI engine
  const aiEngine = useMemo(() => new AIComplianceEngine(orgId), [orgId]);

  // Safety status monitoring
  useEffect(() => {
    const checkSafetyStatus = () => {
      if (!aiSafetyCircuitBreaker['isEnabled']) {
        setState(prev => ({ ...prev, safetyStatus: 'disabled' }));
      } else if (aiSafetyCircuitBreaker['failureCount'] >= 3) {
        setState(prev => ({ ...prev, safetyStatus: 'circuit_open' }));
      } else {
        setState(prev => ({ ...prev, safetyStatus: 'enabled' }));
      }
    };

    const interval = setInterval(checkSafetyStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Handle analysis requests
  const handleAnalysis = useCallback(async (analysisType: string) => {
    // Validate AI authority before proceeding
    const validation = DecisionAuthorityValidator.validateAIAuthority('analyze', analysisType);
    if (!validation.allowed) {
      setState(prev => ({ 
        ...prev, 
        error: `AI Analysis Blocked: ${validation.reason}` 
      }));
      return;
    }

    // Check rate limiting
    if (!aiRateLimiter.canMakeRequest(orgId)) {
      setState(prev => ({ 
        ...prev, 
        error: 'Rate limit exceeded. Please wait before making another request.' 
      }));
      return;
    }

    setState(prev => ({ 
      ...prev, 
      isAnalyzing: true, 
      error: null,
      currentAnalysis: null 
    }));

    try {
      let analysis: ComplianceAnalysis;

      switch (analysisType) {
        case 'parts':
          analysis = await aiEngine.analyzePartsCompliance();
          break;
        case 'chemicals':
          analysis = await aiEngine.analyzeChemicalSafety();
          break;
        case 'maintenance':
          analysis = await aiEngine.analyzeMaintenanceTrends();
          break;
        default:
          throw new Error('Invalid analysis type');
      }

      setState(prev => ({ 
        ...prev, 
        currentAnalysis: analysis,
        isAnalyzing: false 
      }));

    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: `Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        isAnalyzing: false 
      }));
    }
  }, [aiEngine, orgId]);

  // Handle risk assessment
  const handleRiskAssessment = useCallback(async () => {
    const validation = DecisionAuthorityValidator.validateAIAuthority('assess', 'risk');
    if (!validation.allowed) {
      setState(prev => ({ 
        ...prev, 
        error: `Risk Assessment Blocked: ${validation.reason}` 
      }));
      return;
    }

    if (!aiRateLimiter.canMakeRequest(orgId)) {
      setState(prev => ({ 
        ...prev, 
        error: 'Rate limit exceeded. Please wait before making another request.' 
      }));
      return;
    }

    setState(prev => ({ 
      ...prev, 
      isAnalyzing: true, 
      error: null,
      riskAssessment: null 
    }));

    try {
      const risks = await aiEngine.performRiskAssessment();
      setState(prev => ({ 
        ...prev, 
        riskAssessment: risks,
        isAnalyzing: false 
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: `Risk assessment failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        isAnalyzing: false 
      }));
    }
  }, [aiEngine, orgId]);

  // Handle compliance report generation
  const handleGenerateReport = useCallback(async () => {
    const validation = DecisionAuthorityValidator.validateAIAuthority('generate', 'compliance_report');
    if (!validation.allowed) {
      setState(prev => ({ 
        ...prev, 
        error: `Report Generation Blocked: ${validation.reason}` 
      }));
      return;
    }

    if (!aiRateLimiter.canMakeRequest(orgId)) {
      setState(prev => ({ 
        ...prev, 
        error: 'Rate limit exceeded. Please wait before making another request.' 
      }));
      return;
    }

    setState(prev => ({ 
      ...prev, 
      isAnalyzing: true, 
      error: null,
      complianceReport: null 
    }));

    try {
      const report = await aiEngine.generateComplianceReport();
      setState(prev => ({ 
        ...prev, 
        complianceReport: report,
        isAnalyzing: false 
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: `Report generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        isAnalyzing: false 
      }));
    }
  }, [aiEngine, orgId]);

  // Handle natural language queries
  const handleNaturalLanguageQuery = useCallback(async (query: string) => {
    // Validate query doesn't contain restricted actions
    const validation = DecisionAuthorityValidator.validateAIAuthority('query', 'compliance_data');
    if (!validation.allowed) {
      setState(prev => ({ 
        ...prev, 
        error: `Query Blocked: ${validation.reason}` 
      }));
      return;
    }

    if (!aiRateLimiter.canMakeRequest(orgId)) {
      setState(prev => ({ 
        ...prev, 
        error: 'Rate limit exceeded. Please wait before making another request.' 
      }));
      return;
    }

    setState(prev => ({ 
      ...prev, 
      isAnalyzing: true, 
      error: null 
    }));

    try {
      // Simple query parsing for demonstration
      const lowerQuery = query.toLowerCase();
      
      if (lowerQuery.includes('parts') || lowerQuery.includes('part')) {
        await handleAnalysis('parts');
      } else if (lowerQuery.includes('chemical') || lowerQuery.includes('safety')) {
        await handleAnalysis('chemicals');
      } else if (lowerQuery.includes('maintenance') || lowerQuery.includes('trend')) {
        await handleAnalysis('maintenance');
      } else if (lowerQuery.includes('risk') || lowerQuery.includes('assessment')) {
        await handleRiskAssessment();
      } else if (lowerQuery.includes('report') || lowerQuery.includes('summary')) {
        await handleGenerateReport();
      } else {
        setState(prev => ({ 
          ...prev, 
          error: 'I can help with parts compliance, chemical safety, maintenance trends, risk assessment, and compliance reports. Please rephrase your question.',
          isAnalyzing: false 
        }));
      }
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: `Query processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        isAnalyzing: false 
      }));
    }
  }, [handleAnalysis, handleRiskAssessment, handleGenerateReport, orgId]);

  // Emergency safety controls
  const handleEmergencyDisable = () => {
    aiSafetyCircuitBreaker.emergencyDisable();
    setState(prev => ({ ...prev, safetyStatus: 'disabled' }));
  };

  const handleEnable = () => {
    aiSafetyCircuitBreaker.enable();
    setState(prev => ({ ...prev, safetyStatus: 'enabled' }));
  };

  // Helper functions for UI
  const getSafetyStatusColor = (status: string) => {
    switch (status) {
      case 'enabled': return 'text-green-600 bg-green-100';
      case 'disabled': return 'text-red-600 bg-red-100';
      case 'circuit_open': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Safety Status */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI Compliance Assistant</h1>
              <p className="text-gray-600 mt-2">
                Intelligent compliance analysis and risk assessment - Advisory Only
              </p>
            </div>
            
            {/* Safety Status Indicator */}
            <div className="flex items-center space-x-4">
              <div className={`px-4 py-2 rounded-full text-sm font-medium ${getSafetyStatusColor(state.safetyStatus)}`}>
                Safety: {state.safetyStatus.replace('_', ' ').toUpperCase()}
              </div>
              
              {/* Emergency Controls */}
              <div className="flex space-x-2">
                <button
                  onClick={handleEmergencyDisable}
                  className="px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors"
                  disabled={state.safetyStatus === 'disabled'}
                >
                  Emergency Disable
                </button>
                <button
                  onClick={handleEnable}
                  className="px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors"
                  disabled={state.safetyStatus === 'enabled'}
                >
                  Enable
                </button>
              </div>
            </div>
          </div>

          {/* Safety Notice */}
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center">
              <span className="text-blue-600 text-lg mr-2">🔒</span>
              <div>
                <h3 className="text-blue-800 font-medium">AI Safety Restrictions</h3>
                <p className="text-blue-700 text-sm mt-1">
                  This AI assistant provides analysis and recommendations only. 
                  <strong> It cannot approve work orders, modify task cards, or make operational decisions.</strong>
                  All actions require human approval and authority.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {state.error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <span className="text-red-600 text-lg mr-2">⚠️</span>
              <div className="text-red-800">
                <strong>Error:</strong> {state.error}
              </div>
            </div>
          </div>
        )}

        {/* Natural Language Interface */}
        <div className="mb-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Ask Your Compliance Question</h2>
          <div className="flex space-x-4">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="e.g., 'Analyze parts compliance' or 'What are the safety risks?'"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={state.safetyStatus !== 'enabled' || state.isAnalyzing}
            />
            <button
              onClick={() => handleNaturalLanguageQuery(userInput)}
              disabled={!userInput.trim() || state.safetyStatus !== 'enabled' || state.isAnalyzing}
              className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state.isAnalyzing ? 'Analyzing...' : 'Ask AI'}
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Examples: &quot;Check chemical safety&quot;, &quot;Analyze maintenance trends&quot;, &quot;Generate compliance report&quot;
          </p>
        </div>

        {/* Quick Analysis Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button
              onClick={() => handleAnalysis('parts')}
              disabled={state.safetyStatus !== 'enabled' || state.isAnalyzing}
              className="p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="text-center">
                <span className="text-2xl">🔧</span>
                <h3 className="font-medium text-blue-900 mt-2">Parts Compliance</h3>
                <p className="text-sm text-blue-700">Analyze aircraft parts compliance status</p>
              </div>
            </button>

            <button
              onClick={() => handleAnalysis('chemicals')}
              disabled={state.safetyStatus !== 'enabled' || state.isAnalyzing}
              className="p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="text-center">
                <span className="text-2xl">🧪</span>
                <h3 className="font-medium text-purple-900 mt-2">Chemical Safety</h3>
                <p className="text-sm text-purple-700">Review chemical inventory and safety</p>
              </div>
            </button>

            <button
              onClick={() => handleAnalysis('maintenance')}
              disabled={state.safetyStatus !== 'enabled' || state.isAnalyzing}
              className="p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="text-center">
                <span className="text-2xl">📋</span>
                <h3 className="font-medium text-green-900 mt-2">Maintenance Trends</h3>
                <p className="text-sm text-green-700">Analyze maintenance procedure patterns</p>
              </div>
            </button>

            <button
              onClick={handleRiskAssessment}
              disabled={state.safetyStatus !== 'enabled' || state.isAnalyzing}
              className="p-4 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="text-center">
                <span className="text-2xl">⚠️</span>
                <h3 className="font-medium text-orange-900 mt-2">Risk Assessment</h3>
                <p className="text-sm text-orange-700">Comprehensive risk evaluation</p>
              </div>
            </button>
          </div>
        </div>

        {/* Report Generation */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Compliance Reports</h2>
            <button
              onClick={handleGenerateReport}
              disabled={state.safetyStatus !== 'enabled' || state.isAnalyzing}
              className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state.isAnalyzing ? 'Generating...' : 'Generate Full Report'}
            </button>
          </div>
          
          {state.complianceReport && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Compliance Report</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                  {state.complianceReport}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Analysis Results */}
        {state.currentAnalysis && (
          <div className="mb-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                {state.currentAnalysis.analysis_type.replace('_', ' ').toUpperCase()} Analysis
              </h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskLevelColor(state.currentAnalysis.risk_level)}`}>
                Risk: {state.currentAnalysis.risk_level.toUpperCase()}
              </span>
            </div>

            {/* Findings */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Findings</h3>
              <div className="space-y-3">
                {state.currentAnalysis.findings.map((finding) => (
                  <div key={finding.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{finding.description}</h4>
                        <p className="text-sm text-gray-600 mt-1">{finding.evidence}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          <strong>Impact:</strong> {finding.impact}
                        </p>
                        {finding.regulatory_reference && (
                          <p className="text-sm text-gray-600 mt-1">
                            <strong>Reference:</strong> {finding.regulatory_reference}
                          </p>
                        )}
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(finding.severity)}`}>
                        {finding.severity.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Recommendations</h3>
              <div className="space-y-3">
                {state.currentAnalysis.recommendations.map((rec) => (
                  <div key={rec.id} className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-blue-900">{rec.action}</h4>
                        <p className="text-sm text-blue-700 mt-1">{rec.description}</p>
                        <div className="flex space-x-4 mt-2 text-xs text-blue-600">
                          <span><strong>Effort:</strong> {rec.estimated_effort}</span>
                          <span><strong>Benefit:</strong> {rec.expected_benefit}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(rec.priority)}`}>
                        {rec.priority.toUpperCase()}
                      </span>
                    </div>
                    {rec.requires_human_approval && (
                      <div className="mt-2 p-2 bg-yellow-100 rounded text-xs text-yellow-800">
                        ⚠️ Requires Human Approval
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Risk Assessment Results */}
        {state.riskAssessment && (
          <div className="mb-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Risk Assessment Results</h2>
            <div className="space-y-4">
              {state.riskAssessment.map((risk) => (
                <div key={risk.risk_id} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{risk.risk_type.toUpperCase()} Risk</h3>
                      <p className="text-sm text-gray-600">Risk Score: {risk.risk_score}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(risk.impact)}`}>
                        {risk.impact.toUpperCase()}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">Probability: {risk.probability}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 text-sm mb-2">Mitigation Strategies</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {risk.mitigation_strategies.map((strategy, index) => (
                          <li key={index}>• {strategy}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 text-sm mb-2">Monitoring Requirements</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {risk.monitoring_requirements.map((requirement, index) => (
                          <li key={index}>• {requirement}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Safety Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">AI Safety Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">What AI CAN Do</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>✅ Analyze compliance trends and patterns</li>
                <li>✅ Identify potential risks and issues</li>
                <li>✅ Generate compliance reports</li>
                <li>✅ Suggest improvement opportunities</li>
                <li>✅ Monitor regulatory requirements</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">What AI CANNOT Do</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>❌ Approve work orders or task cards</li>
                <li>❌ Modify maintenance procedures</li>
                <li>❌ Authorize aircraft return to service</li>
                <li>❌ Make operational decisions</li>
                <li>❌ Bypass safety controls</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> All AI analysis and recommendations are advisory only. 
              Human approval and authority is required for all operational decisions and actions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIComplianceAssistant;
