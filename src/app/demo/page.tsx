'use client';

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import InvestorLeadForm from "@/components/InvestorLeadForm";

export default function Demo() {
  const [openDemo, setOpenDemo] = useState<string | null>(null);
  const [previewDemo, setPreviewDemo] = useState(0);

  const workspaces = [
    { 
      id: 'maintenance-bay',
      icon: "🛠️", 
      title: "Maintenance Bay", 
      desc: "Work orders, CRS/RII signing, task management", 
      color: "from-blue-50 to-indigo-100",
      demoContent: {
        title: "Maintenance Bay Demo",
        description: "Experience the maintenance workflow with automated compliance tracking",
        features: [
          "Work Order Management",
          "CRS/RII Digital Signing", 
          "Task Assignment & Tracking",
          "Real-time Compliance Monitoring",
          "Audit Trail Generation"
        ]
      }
    },
    { 
      id: 'tool-crib',
      icon: "🧰", 
      title: "Tool Crib", 
      desc: "Tool checkout, calibration tracking, inventory", 
      color: "from-green-50 to-emerald-100",
      demoContent: {
        title: "Tool Crib Demo",
        description: "See how tool management becomes compliance-ready automatically",
        features: [
          "Tool Checkout/Check-in",
          "Calibration Tracking",
          "Inventory Management",
          "Maintenance Scheduling",
          "Compliance Alerts"
        ]
      }
    },
    { 
      id: 'quality-office',
      icon: "🏢", 
      title: "Quality Office", 
      desc: "Audits, NCR/CAPA, compliance monitoring", 
      color: "from-purple-50 to-violet-100",
      demoContent: {
        title: "Quality Office Demo",
        description: "Witness quality management with built-in compliance guarantees",
        features: [
          "Audit Management",
          "NCR/CAPA Tracking",
          "Compliance Dashboards",
          "Regulatory Reporting",
          "Quality Metrics"
        ]
      }
    },
    { 
      id: 'hr-desk',
      icon: "👥", 
      title: "HR Desk", 
      desc: "Staff records, training, qualifications", 
      color: "from-orange-50 to-amber-100",
      demoContent: {
        title: "HR Desk Demo",
        description: "Explore personnel management with automatic compliance tracking",
        features: [
          "Staff Records Management",
          "Training Tracking",
          "Qualification Monitoring",
          "Compliance Alerts",
          "Regulatory Reporting"
        ]
      }
    },
    { 
      id: 'supplier-portal',
      icon: "🤝", 
      title: "Supplier Portal", 
      desc: "Vendor management, task assignments", 
      color: "from-teal-50 to-cyan-100",
      demoContent: {
        title: "Supplier Portal Demo",
        description: "See vendor management with compliance oversight",
        features: [
          "Vendor Onboarding",
          "Task Assignment",
          "Performance Tracking",
          "Compliance Monitoring",
          "Contract Management"
        ]
      }
    },
    { 
      id: 'regulator-dashboard',
      icon: "📊", 
      title: "Regulator Dashboard", 
      desc: "Regulatory oversight, compliance reporting", 
      color: "from-red-50 to-rose-100",
      demoContent: {
        title: "Regulator Dashboard Demo",
        description: "Experience regulatory oversight with real-time compliance data",
        features: [
          "Regulatory Oversight",
          "Compliance Reporting",
          "Audit Trail Access",
          "Real-time Monitoring",
          "Documentation Review"
        ]
      }
    }
  ];

  // Cycle through demo previews every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPreviewDemo((prev) => (prev + 1) % workspaces.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [workspaces.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
             {/* Demo Modals */}
       {openDemo && openDemo !== 'schedule-demo' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">
                    {workspaces.find(w => w.id === openDemo)?.demoContent.title}
                  </h2>
                  <p className="text-lg text-slate-600">
                    {workspaces.find(w => w.id === openDemo)?.demoContent.description}
                  </p>
                </div>
                <button
                  onClick={() => setOpenDemo(null)}
                  className="text-slate-400 hover:text-slate-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              
              <div className="grid lg:grid-cols-3 gap-8 mb-8">
                <div className="lg:col-span-2">
                  <h3 className="text-xl font-semibold text-slate-900 mb-4">Interactive Demo</h3>
                  
                  {/* Maintenance Bay Demo Interface */}
                  {openDemo === 'maintenance-bay' && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-semibold text-slate-900">Work Order #WO-2024-001</h4>
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">In Progress</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-white p-3 rounded-lg border border-slate-200">
                          <div className="text-sm text-slate-500 mb-1">Aircraft</div>
                          <div className="font-medium text-slate-900">Boeing 737-800</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200">
                          <div className="text-sm text-slate-500 mb-1">Priority</div>
                          <div className="font-medium text-orange-600">High</div>
                        </div>
                      </div>
                      
                      <div className="space-y-3 mb-4">
                        <div className="bg-white p-3 rounded-lg border border-slate-200">
                          <div className="text-sm text-slate-500 mb-1">Task</div>
                          <div className="font-medium text-slate-900">Replace landing gear hydraulic seals</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200">
                          <div className="text-sm text-slate-500 mb-1">Technician</div>
                          <div className="font-medium text-slate-900">Mike Johnson (A&P #12345)</div>
                        </div>
                      </div>
                      
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-blue-600">🔄</span>
                          <span className="font-medium text-blue-900">Compliance Tracking Active</span>
                        </div>
                        <div className="text-sm text-blue-700">
                          • CRS/RII signing required • Tool checkout logged • Training verified • Audit trail generated
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tool Crib Demo Interface */}
                  {openDemo === 'tool-crib' && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-semibold text-slate-900">Tool Management Dashboard</h4>
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">Live</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-green-600">247</div>
                          <div className="text-sm text-slate-500">Available</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-orange-600">23</div>
                          <div className="text-sm text-slate-500">Checked Out</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-red-600">5</div>
                          <div className="text-sm text-slate-500">Calibration Due</div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border border-slate-200 mb-4">
                        <h5 className="font-medium text-slate-900 mb-3">Recent Checkouts</h5>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="font-medium text-slate-900">Hydraulic Pressure Gauge</span>
                            <span className="text-sm text-slate-500">Mike Johnson - 2h ago</span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="font-medium text-slate-900">Torque Wrench Set</span>
                            <span className="text-sm text-slate-500">Sarah Chen - 4h ago</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                        <div className="flex items-center space-x-2">
                          <span className="text-yellow-600">⚠️</span>
                          <span className="font-medium text-yellow-900">Calibration Alert</span>
                        </div>
                        <div className="text-sm text-yellow-700 mt-1">
                          Digital caliper #DC-001 calibration expires in 3 days
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Quality Office Demo Interface */}
                  {openDemo === 'quality-office' && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-semibold text-slate-900">Quality Management System</h4>
                        <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">Active</span>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-3 mb-4">
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-green-600">98.7%</div>
                          <div className="text-xs text-slate-500">Compliance Rate</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-blue-600">12</div>
                          <div className="text-xs text-slate-500">Open Audits</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-orange-600">3</div>
                          <div className="text-xs text-slate-500">NCRs</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-red-600">1</div>
                          <div className="text-xs text-slate-500">CAPAs</div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border border-slate-200 mb-4">
                        <h5 className="font-medium text-slate-900 mb-3">Recent Findings</h5>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 py-2">
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                            <span className="text-sm">Documentation review completed - No findings</span>
                          </div>
                          <div className="flex items-center space-x-2 py-2">
                            <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                            <span className="text-sm">Training records need updating - Due in 5 days</span>
                          </div>
                          <div className="flex items-center space-x-2 py-2">
                            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                            <span className="text-sm">Calibration overdue - Requires immediate action</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <div className="flex items-center space-x-2">
                          <span className="text-green-600">✅</span>
                          <span className="font-medium text-green-900">Audit Ready</span>
                        </div>
                        <div className="text-sm text-green-700 mt-1">
                          All critical compliance items are current and verified
                        </div>
                      </div>
                    </div>
                  )}

                  {/* HR Desk Demo Interface */}
                  {openDemo === 'hr-desk' && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-semibold text-slate-900">Personnel Management</h4>
                        <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">Live</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-blue-600">45</div>
                          <div className="text-sm text-slate-500">Active Staff</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-green-600">42</div>
                          <div className="text-sm text-slate-500">Compliant</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-red-600">3</div>
                          <div className="text-sm text-slate-500">Action Required</div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border border-slate-200 mb-4">
                        <h5 className="font-medium text-slate-900 mb-3">Training Alerts</h5>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="font-medium text-slate-900">Mike Johnson</span>
                            <span className="text-sm text-red-600">Safety training expires in 2 days</span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="font-medium text-slate-900">Sarah Chen</span>
                            <span className="text-sm text-orange-600">Recurrent training due in 1 week</span>
                          </div>
                          <div className="flex justify-between items-center py-2">
                            <span className="font-medium text-slate-900">David Wilson</span>
                            <span className="text-sm text-green-600">All training current</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-2">
                          <span className="text-blue-600">📋</span>
                          <span className="font-medium text-blue-900">Compliance Dashboard</span>
                        </div>
                        <div className="text-sm text-blue-700 mt-1">
                          Real-time monitoring of qualifications, training, and regulatory requirements
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Supplier Portal Demo Interface */}
                  {openDemo === 'supplier-portal' && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-semibold text-slate-900">Vendor Management</h4>
                        <span className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm font-medium">Active</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-blue-600">28</div>
                          <div className="text-sm text-slate-500">Active Vendors</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-green-600">15</div>
                          <div className="text-sm text-slate-500">Compliant</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-2xl font-bold text-orange-600">8</div>
                          <div className="text-sm text-slate-500">Review Due</div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border border-slate-200 mb-4">
                        <h5 className="font-medium text-slate-900 mb-3">Recent Activities</h5>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="font-medium text-slate-900">AeroParts Inc.</span>
                            <span className="text-sm text-green-600">Contract renewed - Compliant</span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="font-medium text-slate-900">SkyTech Solutions</span>
                            <span className="text-sm text-orange-600">Performance review due</span>
                          </div>
                          <div className="flex justify-between items-center py-2">
                            <span className="font-medium text-slate-900">Maintenance Pro</span>
                            <span className="text-sm text-blue-600">New task assigned</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-teal-50 p-4 rounded-lg border border-teal-200">
                        <div className="flex items-center space-x-2">
                          <span className="text-teal-600">🤝</span>
                          <span className="font-medium text-teal-900">Supplier Portal</span>
                        </div>
                        <div className="text-sm text-teal-700 mt-1">
                          Centralized vendor management with compliance oversight and performance tracking
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Regulator Dashboard Demo Interface */}
                  {openDemo === 'regulator-dashboard' && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-semibold text-slate-900">Regulatory Compliance Dashboard</h4>
                        <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">Live</span>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-3 mb-4">
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-green-600">98.7%</div>
                          <div className="text-xs text-slate-500">Overall Compliance</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-blue-600">24/7</div>
                          <div className="text-xs text-slate-500">Monitoring</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-orange-600">3</div>
                          <div className="text-xs text-slate-500">Open Issues</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                          <div className="text-xl font-bold text-green-600">0</div>
                          <div className="text-xs text-slate-500">Critical</div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border border-slate-200 mb-4">
                        <h5 className="font-medium text-slate-900 mb-3">Live Compliance Status</h5>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 py-2">
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                            <span className="text-sm">Maintenance procedures - Compliant</span>
                          </div>
                          <div className="flex items-center space-x-2 py-2">
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                            <span className="text-sm">Tool calibration - Compliant</span>
                          </div>
                          <div className="flex items-center space-x-2 py-2">
                            <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                            <span className="text-sm">Training records - Review needed</span>
                          </div>
                          <div className="flex items-center space-x-2 py-2">
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                            <span className="text-sm">Quality management - Compliant</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                        <div className="flex items-center space-x-2">
                          <span className="text-red-600">📊</span>
                          <span className="font-medium text-red-900">Real-Time Monitoring</span>
                        </div>
                        <div className="text-sm text-red-700 mt-1">
                          Live compliance data with instant alerts and regulatory reporting capabilities
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-4">Key Features</h3>
                  <ul className="space-y-3">
                    {workspaces.find(w => w.id === openDemo)?.demoContent.features.map((feature, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-green-600 text-sm">✓</span>
                        </div>
                        <span className="text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="flex justify-center space-x-4">
                <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Request Full Demo
                </button>
                <button 
                  onClick={() => setOpenDemo(null)}
                  className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Demo Modal */}
      {openDemo === 'schedule-demo' && (
        <InvestorLeadForm
          isOpen={true}
          onClose={() => setOpenDemo(null)}
          type="demo"
        />
      )}

      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center">
                <Image
                  src="/logo.png"
                  alt="CloudHangar Logo"
                  width={40}
                  height={40}
                />
              </div>
              <span className="text-xl font-bold text-slate-900">CloudHangar</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-slate-600 hover:text-blue-600 transition-colors">Home</Link>
              <Link href="/#about" className="text-slate-600 hover:text-blue-600 transition-colors">About</Link>
              <Link href="/#nexus" className="text-slate-600 hover:text-blue-600 transition-colors">Nexus</Link>
              <Link href="/#compliance" className="text-slate-600 hover:text-blue-600 transition-colors">Compliance</Link>
            </div>
            <div className="flex items-center">
              <Link href="/" className="px-6 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors font-medium">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
              CloudHangar Nexus
              <span className="text-blue-600 block">Live Demo</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
              Experience the future of aviation compliance. See how Nexus transforms daily operations 
              into automatic, compliant records that regulators can trust.
            </p>
          </div>
        </div>
      </section>

      {/* Demo Navigation */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Choose Your Workspace
            </h2>
            <p className="text-lg text-slate-600">
              Explore different roles and see how Nexus adapts to each user&apos;s needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {workspaces.map((workspace, index) => (
              <div key={index} className={`bg-gradient-to-br ${workspace.color} p-8 rounded-2xl border border-slate-200 hover:shadow-lg transition-shadow`}>
                <div className="text-4xl mb-4">{workspace.icon}</div>
                <h3 className="text-xl font-semibold text-slate-900 mb-3">{workspace.title}</h3>
                <p className="text-slate-600 mb-4">{workspace.desc}</p>
                <button 
                  onClick={() => setOpenDemo(workspace.id)}
                  className="w-full px-4 py-2 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-colors border border-slate-200 cursor-pointer"
                >
                  Launch Demo
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features Demo */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Platform Features
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              See how Nexus automatically generates compliant records from every action
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">
                Real-Time Compliance
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 text-sm">✓</span>
                  </div>
                  <p className="text-slate-700">Every action automatically logged to audit trail</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 text-sm">✓</span>
                  </div>
                  <p className="text-slate-700">Real-time compliance monitoring and alerts</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 text-sm">✓</span>
                  </div>
                  <p className="text-slate-700">Immutable records for regulatory review</p>
                </div>
              </div>
            </div>
                         <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
               <h4 className="text-lg font-semibold text-slate-900 mb-4">Live Demo Preview</h4>
               <div className="text-center mb-4">
                 <div className="text-4xl mb-2">{workspaces[previewDemo].icon}</div>
                 <h5 className="text-lg font-medium text-slate-900 mb-1">{workspaces[previewDemo].title}</h5>
                 <p className="text-sm text-slate-600">{workspaces[previewDemo].desc}</p>
               </div>
               
               {/* Rotating Demo Interface Preview */}
               <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4">
                 <div className="text-center mb-3">
                   <span className="text-xs text-slate-500">Preview: {previewDemo + 1} of {workspaces.length}</span>
                 </div>
                 
                 {/* Maintenance Bay Preview */}
                 {previewDemo === 0 && (
                   <div className="space-y-2">
                     <div className="flex justify-between text-xs">
                       <span className="text-slate-600">Work Order #WO-2024-001</span>
                       <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">In Progress</span>
                     </div>
                     <div className="grid grid-cols-2 gap-2 text-xs">
                       <div className="bg-white p-2 rounded border">
                         <div className="text-slate-500">Aircraft</div>
                         <div className="font-medium text-slate-900">Boeing 737-800</div>
                       </div>
                       <div className="bg-white p-2 rounded border">
                         <div className="text-slate-500">Priority</div>
                         <div className="font-medium text-orange-600">High</div>
                       </div>
                     </div>
                   </div>
                 )}
                 
                 {/* Tool Crib Preview */}
                 {previewDemo === 1 && (
                   <div className="space-y-2">
                     <div className="flex justify-between text-xs">
                       <span className="text-slate-600">Tool Management</span>
                       <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Live</span>
                     </div>
                     <div className="grid grid-cols-3 gap-2 text-xs">
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-green-600">247</div>
                         <div className="text-slate-500">Available</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-orange-600">23</div>
                         <div className="text-slate-500">Checked Out</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-red-600">5</div>
                         <div className="text-slate-500">Calibration Due</div>
                       </div>
                     </div>
                   </div>
                 )}
                 
                 {/* Quality Office Preview */}
                 {previewDemo === 2 && (
                   <div className="space-y-2">
                     <div className="flex justify-between text-xs">
                       <span className="text-slate-600">Quality Management</span>
                       <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">Active</span>
                     </div>
                     <div className="grid grid-cols-2 gap-2 text-xs">
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-green-600">98.7%</div>
                         <div className="text-slate-500">Compliance</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-blue-600">12</div>
                         <div className="text-slate-500">Open Audits</div>
                       </div>
                     </div>
                   </div>
                 )}
                 
                 {/* HR Desk Preview */}
                 {previewDemo === 3 && (
                   <div className="space-y-2">
                     <div className="flex justify-between text-xs">
                       <span className="text-slate-600">Personnel Management</span>
                       <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs">Live</span>
                     </div>
                     <div className="grid grid-cols-3 gap-2 text-xs">
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-blue-600">45</div>
                         <div className="text-slate-500">Active Staff</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-green-600">42</div>
                         <div className="text-slate-500">Compliant</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-red-600">3</div>
                         <div className="text-slate-500">Action Required</div>
                       </div>
                     </div>
                   </div>
                 )}
                 
                 {/* Supplier Portal Preview */}
                 {previewDemo === 4 && (
                   <div className="space-y-2">
                     <div className="flex justify-between text-xs">
                       <span className="text-slate-600">Vendor Management</span>
                       <span className="px-2 py-1 bg-teal-100 text-teal-800 rounded text-xs">Active</span>
                     </div>
                     <div className="grid grid-cols-3 gap-2 text-xs">
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-blue-600">28</div>
                         <div className="text-slate-500">Active Vendors</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-green-600">15</div>
                         <div className="text-slate-500">Compliant</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-orange-600">8</div>
                         <div className="text-slate-500">Review Due</div>
                       </div>
                     </div>
                   </div>
                 )}
                 
                 {/* Regulator Dashboard Preview */}
                 {previewDemo === 5 && (
                   <div className="space-y-2">
                     <div className="flex justify-between text-xs">
                       <span className="text-slate-600">Regulatory Dashboard</span>
                       <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">Live</span>
                     </div>
                     <div className="grid grid-cols-2 gap-2 text-xs">
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-green-600">98.7%</div>
                         <div className="text-slate-500">Overall Compliance</div>
                       </div>
                       <div className="bg-white p-2 rounded border text-center">
                         <div className="text-lg font-bold text-blue-600">24/7</div>
                         <div className="text-slate-500">Monitoring</div>
                       </div>
                     </div>
                   </div>
                 )}
               </div>
               
               <div className="text-center">
                 <p className="text-sm text-slate-600 mb-2">Click &quot;Launch Demo&quot; above to see the full interface</p>
                 <div className="flex justify-center space-x-1">
                   {workspaces.map((_, index) => (
                     <div
                       key={index}
                       className={`w-2 h-2 rounded-full transition-colors ${
                         index === previewDemo ? 'bg-blue-600' : 'bg-slate-300'
                       }`}
                     />
                   ))}
                 </div>
               </div>
             </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to See More?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Schedule a personalized demo to see how Nexus can transform your aviation compliance operations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
                         <button 
               onClick={() => setOpenDemo('schedule-demo')}
               className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-lg font-semibold"
             >
               Schedule Demo
             </button>
            <button className="px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-semibold">
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex items-center justify-center">
                  <Image
                    src="/logo.png"
                    alt="CloudHangar Logo"
                    width={40}
                    height={40}
                  />
                </div>
                <span className="text-xl font-bold">CloudHangar</span>
              </div>
              <p className="text-slate-400">
                Delivering a Workspace for Aviation Teams that guarantees compliance.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-slate-400">
                <li><Link href="/#nexus" className="hover:text-white transition-colors">Nexus Platform</Link></li>
                <li><Link href="/#compliance" className="hover:text-white transition-colors">Compliance Cores</Link></li>
                <li><Link href="/#workspaces" className="hover:text-white transition-colors">Workspaces</Link></li>
                <li><Link href="/demo" className="hover:text-white transition-colors">Demo</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-slate-400">
                <li><Link href="/#about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/#market" className="hover:text-white transition-colors">Market</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-slate-400">
                <li><Link href="#" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Training</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Status</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400">
            <p>&copy; 2024 CloudHangar. All rights reserved. | &quot;Audit Ready from day one&quot;</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
