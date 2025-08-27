// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Enhanced inventory interfaces
interface AircraftPart {
  id: string;
  part_number: string;
  part_name: string;
  description?: string;
  manufacturer?: string;
  part_type: 'structural' | 'electrical' | 'hydraulic' | 'pneumatic' | 'avionics' | 'engine' | 'landing_gear' | 'other';
  serial_number?: string;
  batch_number?: string;
  installation_date?: string;
  removal_date?: string;
  total_flight_hours: number;
  maintenance_cycles: number;
  status: 'installed' | 'in_stock' | 'maintenance' | 'scrapped' | 'quarantine';
  location?: string;
  shelf_life_months?: number;
  expiry_date?: string;
  compliance_status: 'compliant' | 'warning' | 'expired' | 'non_compliant';
  regulatory_authority?: 'EASA' | 'FAA' | 'GCAA' | 'other';
  certification_document?: string;
  last_inspection_date?: string;
  next_inspection_date?: string;
  cost?: number;
  supplier?: string;
  supplier_certification?: string;
  org_id: string;
}

interface TaskCard {
  id: string;
  task_number: string;
  title: string;
  description?: string;
  aircraft_type?: string;
  maintenance_level: 'A' | 'B' | 'C' | 'D' | 'E';
  estimated_hours: number;
  difficulty_level: 'basic' | 'intermediate' | 'advanced' | 'expert';
  regulatory_requirement: boolean;
  compliance_notes?: string;
  org_id: string;
}

interface TaskCardTool {
  id: string;
  task_card_id: string;
  tool_id: string;
  quantity_required: number;
  is_required: boolean;
  notes?: string;
  org_id: string;
}

interface Chemical {
  id: string;
  chemical_name: string;
  chemical_formula?: string;
  cas_number?: string;
  un_number?: string;
  hazard_class?: string;
  hazard_category?: string;
  manufacturer?: string;
  supplier?: string;
  quantity_on_hand: number;
  unit_of_measure?: string;
  location?: string;
  storage_conditions?: string;
  expiry_date?: string;
  batch_number?: string;
  lot_number?: string;
  cost_per_unit?: number;
  sds_document_url?: string;
  sds_revision_date?: string;
  compliance_status: 'compliant' | 'warning' | 'expired' | 'non_compliant';
  regulatory_restrictions?: string;
  org_id: string;
}

interface ComplianceOverview {
  parts: {
    total: number;
    compliant: number;
    warning: number;
    expired: number;
    non_compliant: number;
    percentage: number;
  };
  chemicals: {
    total: number;
    compliant: number;
    warning: number;
    expired: number;
    percentage: number;
  };
  task_cards: {
    total: number;
    completed: number;
    compliant: number;
    non_compliant: number;
    percentage: number;
  };
}

const EnhancedInventoryManager: React.FC = () => {
  const [parts, setParts] = useState<AircraftPart[]>([]);
  const [taskCards, setTaskCards] = useState<TaskCard[]>([]);
  const [taskCardTools, setTaskCardTools] = useState<TaskCardTool[]>([]);
  const [chemicals, setChemicals] = useState<Chemical[]>([]);
  const [complianceOverview, setComplianceOverview] = useState<ComplianceOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'parts' | 'task-cards' | 'chemicals' | 'compliance'>('overview');
  const [selectedPart, setSelectedPart] = useState<AircraftPart | null>(null);
  const [selectedTaskCard, setSelectedTaskCard] = useState<TaskCard | null>(null);
  const [selectedChemical, setSelectedChemical] = useState<Chemical | null>(null);
  const [showPartModal, setShowPartModal] = useState(false);
  const [showTaskCardModal, setShowTaskCardModal] = useState(false);
  const [showChemicalModal, setShowChemicalModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch enhanced inventory data with RLS
  const fetchEnhancedInventoryData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch parts
      const { data: partsData, error: partsError } = await supabase
        .from('aircraft_parts')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('part_name', { ascending: true });

      if (partsError) throw partsError;

      // Fetch task cards
      const { data: taskCardsData, error: taskCardsError } = await supabase
        .from('task_cards')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('task_number', { ascending: true });

      if (taskCardsError) throw taskCardsError;

      // Fetch task card tools
      const { data: taskCardToolsData, error: taskCardToolsError } = await supabase
        .from('task_card_tools')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo');

      if (taskCardToolsError) throw taskCardToolsError;

      // Fetch chemicals
      const { data: chemicalsData, error: chemicalsError } = await supabase
        .from('chemicals')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('chemical_name', { ascending: true });

      if (chemicalsError) throw chemicalsError;

      setParts(partsData || []);
      setTaskCards(taskCardsData || []);
      setTaskCardTools(taskCardToolsData || []);
      setChemicals(chemicalsData || []);

      // Calculate compliance overview
      calculateComplianceOverview(partsData || [], chemicalsData || [], taskCardsData || []);
    } catch (error) {
      console.error('Error fetching enhanced inventory data:', error);
      // Fallback to mock data
      generateMockData();
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Calculate compliance overview
  const calculateComplianceOverview = useCallback((partsData: AircraftPart[], chemicalsData: Chemical[], taskCardsData: TaskCard[]) => {
    const partsOverview = {
      total: partsData.length,
      compliant: partsData.filter(p => p.compliance_status === 'compliant').length,
      warning: partsData.filter(p => p.compliance_status === 'warning').length,
      expired: partsData.filter(p => p.compliance_status === 'expired').length,
      non_compliant: partsData.filter(p => p.compliance_status === 'non_compliant').length,
      percentage: partsData.length > 0 ? 
        (partsData.filter(p => p.compliance_status === 'compliant').length / partsData.length) * 100 : 100
    };

    const chemicalsOverview = {
      total: chemicalsData.length,
      compliant: chemicalsData.filter(c => c.compliance_status === 'compliant').length,
      warning: chemicalsData.filter(c => c.compliance_status === 'warning').length,
      expired: chemicalsData.filter(c => c.compliance_status === 'expired').length,
      percentage: chemicalsData.length > 0 ? 
        (chemicalsData.filter(c => c.compliance_status === 'compliant').length / chemicalsData.length) * 100 : 100
    };

    const taskCardsOverview = {
      total: taskCardsData.length,
      completed: 0, // This would come from task_card_completions table
      compliant: 0, // This would come from task_card_completions table
      non_compliant: 0, // This would come from task_card_completions table
      percentage: 100 // Default for now
    };

    setComplianceOverview({
      parts: partsOverview,
      chemicals: chemicalsOverview,
      task_cards: taskCardsOverview
    });
  }, []);

  // Generate mock data for demonstration
  const generateMockData = useCallback(() => {
    const mockParts: AircraftPart[] = [
      {
        id: '1',
        part_number: 'AP-001',
        part_name: 'Landing Gear Strut',
        description: 'Main landing gear strut assembly',
        manufacturer: 'Boeing',
        part_type: 'landing_gear',
        serial_number: 'LG-2024-001',
        status: 'installed',
        location: 'Hangar A',
        total_flight_hours: 2500,
        maintenance_cycles: 3,
        compliance_status: 'compliant',
        regulatory_authority: 'FAA',
        last_inspection_date: '2024-01-15',
        next_inspection_date: '2024-07-15',
        cost: 15000,
        org_id: 'demo'
      },
      {
        id: '2',
        part_number: 'AP-002',
        part_name: 'Hydraulic Pump',
        description: 'Main hydraulic system pump',
        manufacturer: 'Airbus',
        part_type: 'hydraulic',
        status: 'in_stock',
        location: 'Parts Room B',
        total_flight_hours: 0,
        maintenance_cycles: 0,
        compliance_status: 'compliant',
        regulatory_authority: 'EASA',
        cost: 8500,
        org_id: 'demo'
      },
      {
        id: '3',
        part_number: 'AP-003',
        part_name: 'Avionics Display Unit',
        description: 'Primary flight display',
        manufacturer: 'Honeywell',
        part_type: 'avionics',
        status: 'maintenance',
        location: 'Maintenance Bay',
        total_flight_hours: 1800,
        maintenance_cycles: 2,
        compliance_status: 'warning',
        regulatory_authority: 'GCAA',
        last_inspection_date: '2023-12-01',
        next_inspection_date: '2024-03-01',
        cost: 25000,
        org_id: 'demo'
      }
    ];

    const mockTaskCards: TaskCard[] = [
      {
        id: '1',
        task_number: 'TC-001',
        title: 'Landing Gear Inspection',
        description: 'Complete landing gear system inspection',
        aircraft_type: 'Boeing 737',
        maintenance_level: 'A',
        estimated_hours: 4.0,
        difficulty_level: 'intermediate',
        regulatory_requirement: true,
        org_id: 'demo'
      },
      {
        id: '2',
        task_number: 'TC-002',
        title: 'Hydraulic System Check',
        description: 'Hydraulic system pressure and leak check',
        aircraft_type: 'Airbus A320',
        maintenance_level: 'B',
        estimated_hours: 2.5,
        difficulty_level: 'basic',
        regulatory_requirement: true,
        org_id: 'demo'
      },
      {
        id: '3',
        task_number: 'TC-003',
        title: 'Avionics Calibration',
        description: 'Calibrate primary flight instruments',
        aircraft_type: 'Boeing 777',
        maintenance_level: 'C',
        estimated_hours: 6.0,
        difficulty_level: 'advanced',
        regulatory_requirement: true,
        org_id: 'demo'
      }
    ];

    const mockChemicals: Chemical[] = [
      {
        id: '1',
        chemical_name: 'Aircraft Cleaning Solution',
        chemical_formula: 'Proprietary',
        hazard_class: 'Corrosive',
        quantity_on_hand: 25.0,
        unit_of_measure: 'Liters',
        location: 'Chemical Storage A',
        expiry_date: '2025-12-31',
        compliance_status: 'compliant',
        org_id: 'demo'
      },
      {
        id: '2',
        chemical_name: 'Hydraulic Fluid',
        chemical_formula: 'MIL-PRF-5606',
        hazard_class: 'Combustible',
        quantity_on_hand: 100.0,
        unit_of_measure: 'Liters',
        location: 'Hydraulic Bay',
        expiry_date: '2026-06-30',
        compliance_status: 'compliant',
        org_id: 'demo'
      },
      {
        id: '3',
        chemical_name: 'Corrosion Inhibitor',
        chemical_formula: 'Proprietary',
        hazard_class: 'Toxic',
        quantity_on_hand: 5.0,
        unit_of_measure: 'Liters',
        location: 'Chemical Storage B',
        expiry_date: '2025-08-31',
        compliance_status: 'warning',
        org_id: 'demo'
      }
    ];

    setParts(mockParts);
    setTaskCards(mockTaskCards);
    setChemicals(mockChemicals);
    calculateComplianceOverview(mockParts, mockChemicals, mockTaskCards);
  }, [calculateComplianceOverview]);

  // Initial data fetch
  useEffect(() => {
    fetchEnhancedInventoryData().catch(() => {
      generateMockData();
    });
  }, [fetchEnhancedInventoryData, generateMockData]);

  // Helper functions for styling
  const getComplianceStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'expired': return 'text-red-600 bg-red-100';
      case 'non_compliant': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPartTypeColor = (type: string) => {
    switch (type) {
      case 'structural': return 'text-blue-600 bg-blue-100';
      case 'electrical': return 'text-purple-600 bg-purple-100';
      case 'hydraulic': return 'text-orange-600 bg-orange-100';
      case 'pneumatic': return 'text-indigo-600 bg-indigo-100';
      case 'avionics': return 'text-pink-600 bg-pink-100';
      case 'engine': return 'text-red-600 bg-red-100';
      case 'landing_gear': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getHazardClassColor = (hazard: string) => {
    switch (hazard) {
      case 'Corrosive': return 'text-red-600 bg-red-100';
      case 'Combustible': return 'text-orange-600 bg-orange-100';
      case 'Toxic': return 'text-purple-600 bg-purple-100';
      case 'Flammable': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Enhanced Inventory Manager</h1>
          <p className="text-gray-600 mt-2">
            Comprehensive management of aircraft parts, task card tools, and chemicals with compliance tracking
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'parts', label: 'Aircraft Parts', icon: '🔧' },
              { id: 'task-cards', label: 'Task Cards', icon: '📋' },
              { id: 'chemicals', label: 'Chemicals', icon: '🧪' },
              { id: 'compliance', label: 'Compliance', icon: '✅' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as 'overview' | 'parts' | 'task-cards' | 'chemicals' | 'compliance')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md font-medium transition-colors ${
                  selectedTab === tab.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {selectedTab === 'overview' && (
          <div className="space-y-8">
            {/* Compliance Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <span className="text-2xl">🔧</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Parts Compliance</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {complianceOverview?.parts.percentage.toFixed(1)}%
                    </p>
                    <p className="text-sm text-gray-500">
                      {complianceOverview?.parts.compliant} of {complianceOverview?.parts.total} compliant
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <span className="text-2xl">📋</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Task Cards</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {taskCards.length}
                    </p>
                    <p className="text-sm text-gray-500">
                      Maintenance procedures defined
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <span className="text-2xl">🧪</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Chemical Compliance</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {complianceOverview?.chemicals.percentage.toFixed(1)}%
                    </p>
                    <p className="text-sm text-gray-500">
                      {complianceOverview?.chemicals.compliant} of {complianceOverview?.chemicals.total} compliant
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setShowPartModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
                >
                  + Add Part
                </button>
                <button
                  onClick={() => setShowTaskCardModal(true)}
                  className="px-4 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 transition-colors"
                >
                  + Add Task Card
                </button>
                <button
                  onClick={() => setShowChemicalModal(true)}
                  className="px-4 py-2 bg-purple-600 text-white font-medium rounded-md hover:bg-purple-700 transition-colors"
                >
                  + Add Chemical
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {parts.slice(0, 3).map((part) => (
                  <div key={part.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <span className="text-lg">🔧</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{part.part_name}</p>
                      <p className="text-xs text-gray-500">
                        {part.status} • {part.location} • {part.compliance_status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'parts' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Aircraft Parts</h2>
              <button
                onClick={() => setShowPartModal(true)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                + Add Part
              </button>
            </div>

            {/* Filters */}
            <div className="flex space-x-4 mb-4">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="installed">Installed</option>
                <option value="in_stock">In Stock</option>
                <option value="maintenance">Maintenance</option>
                <option value="scrapped">Scrapped</option>
                <option value="quarantine">Quarantine</option>
              </select>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Filter by part type"
              >
                <option value="all">All Types</option>
                <option value="structural">Structural</option>
                <option value="electrical">Electrical</option>
                <option value="hydraulic">Hydraulic</option>
                <option value="pneumatic">Pneumatic</option>
                <option value="avionics">Avionics</option>
                <option value="engine">Engine</option>
                <option value="landing_gear">Landing Gear</option>
              </select>
            </div>

            {/* Parts Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Part
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Compliance
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {parts
                    .filter(part => filterStatus === 'all' || part.status === filterStatus)
                    .filter(part => filterType === 'all' || part.part_type === filterType)
                    .map((part) => (
                    <tr key={part.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{part.part_name}</div>
                          <div className="text-sm text-gray-500">{part.part_number}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPartTypeColor(part.part_type)}`}>
                          {part.part_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {part.status.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {part.location || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceStatusColor(part.compliance_status)}`}>
                          {part.compliance_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setSelectedPart(part)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Edit
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedTab === 'task-cards' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Task Cards</h2>
              <button
                onClick={() => setShowTaskCardModal(true)}
                className="px-4 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 transition-colors"
              >
                + Add Task Card
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {taskCards.map((taskCard) => (
                <div key={taskCard.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">{taskCard.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      taskCard.regulatory_requirement ? 'text-red-600 bg-red-100' : 'text-green-600 bg-green-100'
                    }`}>
                      {taskCard.regulatory_requirement ? 'Regulatory' : 'Optional'}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{taskCard.description}</p>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                    <div>Aircraft: {taskCard.aircraft_type || 'All'}</div>
                    <div>Level: {taskCard.maintenance_level}</div>
                    <div>Hours: {taskCard.estimated_hours}</div>
                    <div>Difficulty: {taskCard.difficulty_level}</div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {taskCard.task_number}
                    </span>
                    <button
                      onClick={() => setSelectedTaskCard(taskCard)}
                      className="text-blue-600 hover:text-blue-900 text-sm"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'chemicals' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Chemical Inventory</h2>
              <button
                onClick={() => setShowChemicalModal(true)}
                className="px-4 py-2 bg-purple-600 text-white font-medium rounded-md hover:bg-purple-700 transition-colors"
              >
                + Add Chemical
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {chemicals.map((chemical) => (
                <div key={chemical.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">{chemical.chemical_name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getHazardClassColor(chemical.hazard_class || '')}`}>
                      {chemical.hazard_class || 'Unknown'}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-3">
                    {chemical.chemical_formula && <div>Formula: {chemical.chemical_formula}</div>}
                    {chemical.cas_number && <div>CAS: {chemical.cas_number}</div>}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                    <div>Quantity: {chemical.quantity_on_hand} {chemical.unit_of_measure}</div>
                    <div>Location: {chemical.location || 'N/A'}</div>
                    {chemical.expiry_date && (
                      <div>Expires: {new Date(chemical.expiry_date).toLocaleDateString()}</div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceStatusColor(chemical.compliance_status)}`}>
                      {chemical.compliance_status}
                    </span>
                    <button
                      onClick={() => setSelectedChemical(chemical)}
                      className="text-blue-600 hover:text-blue-900 text-sm"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'compliance' && (
          <div className="space-y-6">
            {/* Parts Compliance */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Parts Compliance Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{complianceOverview?.parts.compliant}</div>
                  <div className="text-sm text-gray-500">Compliant</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{complianceOverview?.parts.warning}</div>
                  <div className="text-sm text-gray-500">Warning</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{complianceOverview?.parts.expired}</div>
                  <div className="text-sm text-gray-500">Expired</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{complianceOverview?.parts.non_compliant}</div>
                  <div className="text-sm text-gray-500">Non-Compliant</div>
                </div>
              </div>
            </div>

            {/* Chemical Compliance */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Chemical Compliance Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{complianceOverview?.chemicals.compliant}</div>
                  <div className="text-sm text-gray-500">Compliant</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{complianceOverview?.chemicals.warning}</div>
                  <div className="text-sm text-gray-500">Warning</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{complianceOverview?.chemicals.expired}</div>
                  <div className="text-sm text-gray-500">Expired</div>
                </div>
              </div>
            </div>

            {/* Compliance Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Compliance Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="px-4 py-2 bg-yellow-600 text-white font-medium rounded-md hover:bg-yellow-700 transition-colors">
                  Review Warning Items
                </button>
                <button className="px-4 py-2 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 transition-colors">
                  Address Expired Items
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedInventoryManager;
