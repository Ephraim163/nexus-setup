'use client';

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import InvestorLeadForm from "@/components/InvestorLeadForm";

export default function Investor() {
  const [isInvestorFormOpen, setIsInvestorFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Investor Lead Form */}
      <InvestorLeadForm 
        isOpen={isInvestorFormOpen} 
        onClose={() => setIsInvestorFormOpen(false)} 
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
              <Link href="/" className="text-slate-600 hover:text-blue-600 transition-colors">Home</Link>
              <Link href="/#about" className="text-slate-600 hover:text-blue-600 transition-colors">About</Link>
              <Link href="/#nexus" className="text-slate-600 hover:text-blue-600 transition-colors">Nexus</Link>
              <Link href="/#market" className="text-slate-600 hover:text-blue-600 transition-colors">Market</Link>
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
            <div className="mb-6">
              <span className="inline-block px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold mb-4">
                🚀 Investment Opportunity
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
              Join the Aviation
              <span className="text-blue-600 block">Compliance Revolution</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-4xl mx-auto">
              CloudHangar is seeking strategic investors to accelerate our mission of becoming 
              the global standard for digital aviation compliance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-semibold">
                Download Investor Deck
              </button>
              <button 
                className="px-8 py-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-lg font-semibold"
                onClick={() => setIsInvestorFormOpen(true)}
              >
                Schedule Meeting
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
      </section>

      {/* Investment Highlights */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Investment Highlights
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Why CloudHangar represents a unique opportunity in the aviation technology space
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: "🥇", title: "First-Mover Advantage", desc: "No existing end-to-end aviation compliance platform", color: "from-blue-50 to-indigo-100" },
              { icon: "🛡️", title: "Defensible IP", desc: "12 compliance cores + role-based workspaces", color: "from-green-50 to-emerald-100" },
              { icon: "📈", title: "Recurring Revenue", desc: "SaaS subscription model with predictable cash flow", color: "from-purple-50 to-violet-100" },
              { icon: "🌍", title: "Global Market", desc: "EASA, FAA, ICAO, GCAA regulatory markets", color: "from-orange-50 to-amber-100" },
              { icon: "🔒", title: "Regulatory Compliance", desc: "Built for aviation authorities, not just users", color: "from-teal-50 to-cyan-100" },
              { icon: "⚡", title: "Scalable Platform", desc: "Cloud-based solution for enterprise growth", color: "from-red-50 to-pink-100" }
            ].map((highlight, index) => (
              <div key={index} className={`bg-gradient-to-br ${highlight.color} p-8 rounded-2xl border border-slate-200 hover:shadow-lg transition-shadow`}>
                <div className="text-4xl mb-4">{highlight.icon}</div>
                <h3 className="text-xl font-semibold text-slate-900 mb-3">{highlight.title}</h3>
                <p className="text-slate-600">{highlight.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Market Analysis */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">
                Massive Market Opportunity
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">Total Addressable Market</h3>
                  <div className="text-3xl font-bold text-blue-600 mb-2">$90B+</div>
                  <p className="text-slate-600">Global aviation MRO (Maintenance, Repair & Overhaul) industry</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">Compliance Sub-market</h3>
                  <div className="text-3xl font-bold text-blue-600 mb-2">$10B+</div>
                  <p className="text-slate-600">Software and services for regulatory compliance</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">Target Customers</h3>
                  <div className="text-lg font-semibold text-slate-700 mb-2">MROs, Airlines, Aviation Companies</div>
                  <p className="text-slate-600">Global network of maintenance organizations and carriers</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-8 rounded-2xl">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">
                Why Aviation Compliance?
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">✓</span>
                  </div>
                  <p className="text-slate-700">Regulatory requirements are mandatory, not optional</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">✓</span>
                  </div>
                  <p className="text-slate-700">Current solutions are fragmented and inadequate</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">✓</span>
                  </div>
                  <p className="text-slate-700">Digital transformation is accelerating in aviation</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm">✓</span>
                  </div>
                  <p className="text-slate-700">Regulators demand modern, digital compliance</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Business Model */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Business Model & Growth
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              SaaS subscription model with multiple revenue streams and global scalability
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">💳</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Per-User Pricing</h3>
              <p className="text-slate-600">Scalable pricing based on company size and usage</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🔄</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Recurring Revenue</h3>
              <p className="text-slate-600">Monthly/annual subscriptions with high retention rates</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🌐</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Global Expansion</h3>
              <p className="text-slate-600">Multi-region deployment with local compliance expertise</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Invest?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join us in transforming aviation compliance and building the future of digital aviation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-lg font-semibold">
              Download Investor Deck
            </button>
            <button 
              className="px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-semibold"
              onClick={() => setIsInvestorFormOpen(true)}
            >
              Schedule Investor Meeting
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
                <li><Link href="/investor" className="hover:text-white transition-colors">Investors</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Investors</h4>
              <ul className="space-y-2 text-slate-400">
                <li><Link href="/investor" className="hover:text-white transition-colors">Investment Info</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Financials</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Roadmap</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Schedule Meeting</Link></li>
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
