'use client';

import Image from "next/image";
import { useState } from "react";
import InvestorLeadForm from "@/components/InvestorLeadForm";

export default function Home() {
  const [isInvestorFormOpen, setIsInvestorFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Investor Lead Form */}
      <InvestorLeadForm 
        isOpen={isInvestorFormOpen} 
        onClose={() => setIsInvestorFormOpen(false)}
        type="demo"
      />
      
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
              <a href="#about" className="text-slate-600 hover:text-blue-600 transition-colors">About</a>
              <a href="#nexus" className="text-slate-600 hover:text-blue-600 transition-colors">Nexus</a>
              <a href="#market" className="text-slate-600 hover:text-blue-600 transition-colors">Market</a>
              <a href="#compliance" className="text-slate-600 hover:text-blue-600 transition-colors">Compliance</a>
              <a href="#contact" className="text-slate-600 hover:text-blue-600 transition-colors">Contact</a>
            </div>
            <div className="flex items-center">
              <a href="/auth/signin" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                Sign In
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="mb-6">
              <span className="inline-block px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold mb-4">
                ✈️ Aviation Compliance Platform
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
              The Future of
              <span className="text-blue-600 block">Aviation Compliance</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-4xl mx-auto">
              <strong>CloudHangar</strong> is building <strong>Nexus</strong> — the world&apos;s first end-to-end aviation compliance platform.
              We&apos;re transforming how MROs, airlines, and regulators manage safety, quality, and regulatory requirements.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button 
                className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-semibold"
                onClick={() => setIsInvestorFormOpen(true)}
              >
                Request Demo
              </button>
              <button className="px-8 py-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-lg font-semibold">
                <a href="/investor">Investor Deck</a>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-white/80 backdrop-blur-sm p-4 rounded-lg border border-slate-200">
                <div className="text-2xl font-bold text-blue-600">$90B+</div>
                <div className="text-sm text-slate-600">Aviation MRO Market</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm p-4 rounded-lg border border-slate-200">
                <div className="text-2xl font-bold text-blue-600">$10B+</div>
                <div className="text-sm text-slate-600">Compliance Sub-market</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm p-4 rounded-lg border border-slate-200">
                <div className="text-2xl font-bold text-blue-600">100%</div>
                <div className="text-sm text-slate-600">Compliance Guarantee</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Aviation-themed background elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-32 h-32 bg-blue-100 rounded-full opacity-20"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-blue-200 rounded-full opacity-30"></div>
          <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-blue-100 rounded-full opacity-20"></div>
        </div>
      </section>

      {/* About CloudHangar Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">
                About CloudHangar
              </h2>
              <p className="text-lg text-slate-600 mb-6">
                <strong>CloudHangar</strong> is a compliance-first aviation SaaS startup building the future of aviation maintenance compliance. 
                We&apos;re positioned to become the global standard for digital aviation compliance.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">🎯</span>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Mission</p>
                    <p className="text-slate-600">Deliver a Workspace for Aviation Teams that guarantees compliance</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">🚀</span>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Vision</p>
                    <p className="text-slate-600">Become the global standard for digital aviation compliance</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">🛡️</span>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Positioning</p>
                    <p className="text-slate-600">&quot;Audit Ready from day one&quot;</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-8 rounded-2xl">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">
                Why This Matters
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 text-sm">✈️</span>
                  </div>
                  <p className="text-slate-700"><strong>MROs & Airlines:</strong> Reduce audit failure risk, prevent lost tools, avoid expired training</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 text-sm">🏛️</span>
                  </div>
                  <p className="text-slate-700"><strong>Regulators:</strong> Live compliance dashboards, immutable records, digital compliance</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 text-sm">💼</span>
                  </div>
                  <p className="text-slate-700"><strong>CloudHangar:</strong> Defensible IP, recurring revenue, market leadership</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is Nexus Section */}
      <section id="nexus" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              What is CloudHangar Nexus?
            </h2>
            <p className="text-xl text-slate-600 max-w-4xl mx-auto">
              <strong>Nexus</strong> is our flagship compliance platform — a comprehensive, integrated solution that transforms 
              how aviation teams work while guaranteeing regulatory compliance.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">
                The Platform Architecture
              </h3>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-bold">🎨</span>
                    </div>
                    <h4 className="font-semibold text-slate-900">Workspace Layer (UI)</h4>
                  </div>
                  <p className="text-slate-600">Role-based dashboards for mechanics, inspectors, QA, HR, and regulators</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-bold">⚙️</span>
                    </div>
                    <h4 className="font-semibold text-slate-900">Core Layer (Compliance)</h4>
                  </div>
                  <p className="text-slate-600">12 integrated compliance cores that automatically generate compliant records</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-bold">🛡️</span>
                    </div>
                    <h4 className="font-semibold text-slate-900">Compliance Layer</h4>
                  </div>
                  <p className="text-slate-600">Immutable logs and regulator-ready audit trails</p>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">
                Key Differentiators
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">1</span>
                  </div>
                  <p className="text-slate-700"><strong>Compliance-first design</strong> — Built for regulators, not just users</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">2</span>
                  </div>
                  <p className="text-slate-700"><strong>Real-time compliance</strong> — Live monitoring and alerts</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">3</span>
                  </div>
                  <p className="text-slate-700"><strong>Automatic record generation</strong> — No manual compliance work</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">4</span>
                  </div>
                  <p className="text-slate-700"><strong>Integrated platform</strong> — All compliance needs in one system</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Market Opportunity Section */}
      <section id="market" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Massive Market Opportunity
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              The aviation industry is ready for digital transformation, and compliance is the perfect entry point.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✈️</span>
              </div>
              <h3 className="text-2xl font-bold text-blue-600 mb-2">$90B+</h3>
              <p className="text-slate-600">Total Aviation MRO Industry</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📊</span>
              </div>
              <h3 className="text-2xl font-bold text-blue-600 mb-2">$10B+</h3>
              <p className="text-slate-600">Compliance Sub-market</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🌍</span>
              </div>
              <h3 className="text-2xl font-bold text-blue-600 mb-2">Global</h3>
              <p className="text-slate-600">EASA, FAA, ICAO, GCAA Markets</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📈</span>
              </div>
              <h3 className="text-2xl font-bold text-blue-600 mb-2">SaaS</h3>
              <p className="text-slate-600">Recurring Revenue Model</p>
            </div>
          </div>
          
          <div className="mt-16 bg-gradient-to-r from-blue-50 to-indigo-100 p-8 rounded-2xl">
            <h3 className="text-2xl font-bold text-slate-900 mb-4 text-center">
              Target Customers
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-4xl mb-2">🛠️</div>
                <h4 className="font-semibold text-slate-900 mb-2">MROs</h4>
                <p className="text-slate-600 text-sm">Maintenance, Repair & Overhaul companies</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">✈️</div>
                <h4 className="font-semibold text-slate-900 mb-2">Airlines</h4>
                <p className="text-slate-600 text-sm">Commercial and cargo airlines</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">🏭</div>
                <h4 className="font-semibold text-slate-900 mb-2">Aviation Companies</h4>
                <p className="text-slate-600 text-sm">Manufacturers and service providers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12 Compliance Cores Section */}
      <section id="compliance" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Built on 12 Compliance Cores
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Every role&apos;s daily work automatically generates compliant records. 
              No missing signatures, no expired certs, no misplaced tools.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: "📋", title: "Work Orders", desc: "Track maintenance tasks with CRS/RII sign-offs" },
              { icon: "🛠️", title: "Tooling", desc: "Manage calibrated tools and calibration schedules" },
              { icon: "👥", title: "HR & Competence", desc: "Track licenses, type-ratings, and training" },
              { icon: "🏭", title: "Engineering & Logistics", desc: "Parts tracking and supply chain management" },
              { icon: "✅", title: "Quality & Audits", desc: "Internal audits and CAPA workflows" },
              { icon: "🎓", title: "Training", desc: "Training programs and certification tracking" },
              { icon: "🤝", title: "Supplier Management", desc: "Vendor approvals and compliance tracking" },
              { icon: "📁", title: "Document Control", desc: "Version control for AMM, SRM, IPC, MEL" },
              { icon: "🚨", title: "Safety Management", desc: "Hazard reporting and risk assessments" },
              { icon: "🔒", title: "Security", desc: "Access control and cyber resilience" },
              { icon: "🤖", title: "AI Assistant", desc: "Predictive insights and compliance alerts" },
              { icon: "📚", title: "Records Retention", desc: "Immutable, regulator-ready archives" }
            ].map((core, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-slate-200">
                <div className="text-3xl mb-3">{core.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-2">{core.title}</h3>
                <p className="text-slate-600 text-sm">{core.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investor CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Join the Aviation Compliance Revolution
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            CloudHangar is seeking strategic investors to accelerate our mission of becoming 
            the global standard for digital aviation compliance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <button className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-lg font-semibold">
              <a href="/investor">Investor Deck</a>
            </button>
            <button 
              className="px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-semibold"
              onClick={() => setIsInvestorFormOpen(true)}
            >
              Schedule Meeting
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20">
              <div className="text-2xl font-bold text-white">First-Mover</div>
              <div className="text-sm text-blue-100">Advantage in Aviation Compliance</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20">
              <div className="text-2xl font-bold text-white">Defensible IP</div>
              <div className="text-sm text-blue-100">12 Compliance Cores + Workspaces</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20">
              <div className="text-2xl font-bold text-white">Recurring Revenue</div>
              <div className="text-sm text-blue-100">SaaS Subscription Model</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-white py-16">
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
                <li><a href="#nexus" className="hover:text-white transition-colors">Nexus Platform</a></li>
                <li><a href="#compliance" className="hover:text-white transition-colors">Compliance Cores</a></li>
                <li><a href="#workspaces" className="hover:text-white transition-colors">Workspaces</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#about" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#market" className="hover:text-white transition-colors">Market</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Investors</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Financials</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Roadmap</a></li>
                <li><button 
                  onClick={() => setIsInvestorFormOpen(true)}
                  className="hover:text-white transition-colors text-left w-full"
                >
                  Schedule Meeting
                </button></li>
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
