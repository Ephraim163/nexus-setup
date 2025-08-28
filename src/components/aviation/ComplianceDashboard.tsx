'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-client';

interface ComplianceData {
  totalAircraft: number;
  compliantAircraft: number;
  overdueInspections: number;
  activeWorkOrders: number;
  criticalWorkOrders: number;
  qualityIssues: number;
}

interface AircraftCompliance {
  tailNumber: string;
  status: string;
  lastInspection: string;
  nextInspection: string;
  complianceStatus: 'compliant' | 'due_soon' | 'overdue';
}

interface WorkOrderStatus {
  woNumber: string;
  title: string;
  priority: string;
  status: string;
  aircraft: string;
  daysRemaining: number;
}

export default function ComplianceDashboard() {
  const [complianceData, setComplianceData] = useState<ComplianceData | null>(null);
  const [aircraftCompliance, setAircraftCompliance] = useState<AircraftCompliance[]>([]);
  const [workOrderStatus, setWorkOrderStatus] = useState<WorkOrderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchComplianceData();
  }, []);

  const fetchComplianceData = async () => {
    try {
      setLoading(true);
      
      // Fetch aircraft compliance data
      const { data: aircraftData, error: aircraftError } = await supabase
        .from('aircraft')
        .select('*')
        .order('next_inspection_date');

      if (aircraftError) throw aircraftError;

      // Fetch work orders data
      const { data: workOrderData, error: woError } = await supabase
        .from('work_orders')
        .select(`
          *,
          aircraft:aircraft(tail_number)
        `)
        .order('priority', { ascending: false });

      if (woError) throw woError;

      // Process aircraft compliance
      const processedAircraft = aircraftData.map(aircraft => {
        const nextInspection = new Date(aircraft.next_inspection_date);
        const today = new Date();
        const daysUntilInspection = Math.ceil((nextInspection.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        let complianceStatus: 'compliant' | 'due_soon' | 'overdue';
        if (daysUntilInspection < 0) {
          complianceStatus = 'overdue';
        } else if (daysUntilInspection <= 30) {
          complianceStatus = 'due_soon';
        } else {
          complianceStatus = 'compliant';
        }

        return {
          tailNumber: aircraft.tail_number,
          status: aircraft.status,
          lastInspection: aircraft.last_inspection_date,
          nextInspection: aircraft.next_inspection_date,
          complianceStatus
        };
      });

      // Process work order status
      const processedWorkOrders = workOrderData.map(wo => {
        const scheduledStart = new Date(wo.scheduled_start_date);
        const today = new Date();
        const daysRemaining = Math.ceil((scheduledStart.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        return {
          woNumber: wo.wo_number,
          title: wo.title,
          priority: wo.priority,
          status: wo.status,
          aircraft: wo.aircraft?.tail_number || 'Unknown',
          daysRemaining
        };
      });

      // Calculate compliance metrics
      const totalAircraft = aircraftData.length;
      const compliantAircraft = processedAircraft.filter(a => a.complianceStatus === 'compliant').length;
      const overdueInspections = processedAircraft.filter(a => a.complianceStatus === 'overdue').length;
      const activeWorkOrders = workOrderData.filter(wo => wo.status === 'in_progress').length;
      const criticalWorkOrders = workOrderData.filter(wo => wo.priority === 'critical').length;

      setComplianceData({
        totalAircraft,
        compliantAircraft,
        overdueInspections,
        activeWorkOrders,
        criticalWorkOrders,
        qualityIssues: 0 // Placeholder for future quality metrics
      });

      setAircraftCompliance(processedAircraft);
      setWorkOrderStatus(processedWorkOrders);
      setError(null);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch compliance data');
    } finally {
      setLoading(false);
    }
  };

  const getComplianceColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-100';
      case 'due_soon': return 'text-yellow-600 bg-yellow-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex">
          <div className="text-red-600">⚠️ Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Aviation Compliance Dashboard</h1>
        <p className="text-gray-600">Real-time monitoring of aircraft compliance and maintenance status</p>
      </div>

      {/* Compliance Metrics */}
      {complianceData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Aircraft</p>
                <p className="text-2xl font-bold text-gray-900">{complianceData.totalAircraft}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Compliant Aircraft</p>
                <p className="text-2xl font-bold text-gray-900">{complianceData.compliantAircraft}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Overdue Inspections</p>
                <p className="text-2xl font-bold text-gray-900">{complianceData.overdueInspections}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Critical Work Orders</p>
                <p className="text-2xl font-bold text-gray-900">{complianceData.criticalWorkOrders}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aircraft Compliance Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Aircraft Compliance Status</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tail Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Inspection</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Inspection</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Compliance</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {aircraftCompliance.map((aircraft, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{aircraft.tailNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aircraft.status}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aircraft.lastInspection}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aircraft.nextInspection}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getComplianceColor(aircraft.complianceStatus)}`}>
                      {aircraft.complianceStatus.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Work Order Status */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Active Work Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Work Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aircraft</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days Remaining</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {workOrderStatus.map((wo, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{wo.woNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{wo.aircraft}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{wo.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(wo.priority)}`}>
                      {wo.priority.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{wo.status.replace('_', ' ')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {wo.daysRemaining < 0 ? 'Overdue' : `${wo.daysRemaining} days`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <button
          onClick={fetchComplianceData}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh Data
        </button>
      </div>
    </div>
  );
}