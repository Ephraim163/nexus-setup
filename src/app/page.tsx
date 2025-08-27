'use client';

import { useState } from "react";
import InvestorLeadForm from "@/components/InvestorLeadForm";
import OptimizedImage from "@/components/OptimizedImage";
import DatabaseTest from "@/components/DatabaseTest";

export default function Home() {
  const [isInvestorFormOpen, setIsInvestorFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-secondary via-background-tertiary to-background-secondary">
      {/* Investor Lead Form */}
      <InvestorLeadForm 
        isOpen={isInvestorFormOpen} 
        onClose={() => setIsInvestorFormOpen(false)}
        type="demo"
      />
      
      {/* Professional Corporate Navigation */}
      <nav className="nav-corporate sticky top-0 z-50">
        <div className="container-corporate">
          <div className="flex justify-between items-center h-20">
            {/* Enhanced Logo Display */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center bg-white rounded-full p-3 shadow-lg border-2 border-corporate-blue">
                <OptimizedImage
                  src="/nexus-logo.png"
                  alt="CloudHangar Nexus Logo"
                  width={40}
                  height={40}
                  className="rounded-full"
                  priority={true}
                  placeholder="empty"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-heading-4 text-corporate-blue font-bold">CloudHangar</span>
                <span className="text-body-small text-corporate-gray font-medium">Nexus Platform</span>
              </div>
            </div>
            
            {/* Navigation Links */}
            <div className="hidden lg:flex items-center space-x-8">
              <a href="#about" className="text-body font-medium text-corporate-gray hover:text-corporate-blue transition-colors">About</a>
              <a href="#nexus" className="text-body font-medium text-corporate-gray hover:text-corporate-blue transition-colors">Nexus</a>
              <a href="#market" className="text-body font-medium text-corporate-gray hover:text-corporate-blue transition-colors">Market</a>
              <a href="#compliance" className="text-body font-medium text-corporate-gray hover:text-corporate-blue transition-colors">Compliance</a>
              <a href="#contact" className="text-body font-medium text-corporate-gray hover:text-corporate-blue transition-colors">Contact</a>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex items-center space-x-4">
              <a href="/auth/signin" className="btn-corporate">
                Sign In to Nexus
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Professional Hero Section */}
      <section className="section-corporate relative overflow-hidden">
        <div className="container-corporate">
          <div className="text-center max-w-6xl mx-auto">
            {/* Professional Badge */}
            <div className="mb-8 animate-fade-in-up">
              <span className="badge-corporate badge-primary">
                ✈️ Professional Aviation Compliance Platform
              </span>
            </div>
            
            {/* Hero Title */}
            <h1 className="text-heading-1 mb-8 animate-fade-in-up">
              <span className="text-text-primary">The Future of</span>
              <span className="text-corporate-blue block">Aviation Compliance</span>
            </h1>
            
            {/* Hero Description */}
            <p className="text-body-large mb-12 max-w-5xl mx-auto animate-fade-in-up">
              <strong className="text-corporate-blue">CloudHangar</strong> is building <strong className="text-corporate-blue">Nexus</strong> — the world&apos;s first end-to-end aviation compliance platform.
              We&apos;re transforming how MROs, airlines, and regulators manage safety, quality, and regulatory requirements.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16 animate-fade-in-up">
              <button 
                className="btn-corporate text-lg px-12 py-6"
                onClick={() => setIsInvestorFormOpen(true)}
              >
                🚀 Request Demo
              </button>
              <a href="/investor" className="btn-corporate-secondary text-lg px-12 py-6">
                📊 Investor Deck
              </a>
            </div>
            
            {/* Market Statistics */}
            <div className="grid-corporate-3 max-w-5xl mx-auto animate-fade-in-up">
              <div className="card-corporate-elevated p-8 text-center hover-lift">
                <div className="text-heading-2 text-corporate-blue mb-3 font-bold">$90B+</div>
                <div className="text-body font-medium">Aviation MRO Market</div>
                <div className="text-body-small mt-2">Global maintenance market</div>
              </div>
              <div className="card-corporate-elevated p-8 text-center hover-lift">
                <div className="text-heading-2 text-corporate-blue mb-3 font-bold">$10B+</div>
                <div className="text-body font-medium">Compliance Sub-market</div>
                <div className="text-body-small mt-2">Regulatory compliance</div>
              </div>
              <div className="card-corporate-elevated p-8 text-center hover-lift">
                <div className="text-heading-2 text-corporate-blue mb-3 font-bold">100%</div>
                <div className="text-body font-medium">Compliance Guarantee</div>
                <div className="text-body-small mt-2">Regulatory adherence</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Professional Background Elements */}
        <div className="absolute inset-0 -z-10">
          {/* Corporate geometric shapes */}
          <div className="absolute top-32 left-10 w-40 h-40 bg-gradient-to-br from-corporate-blue/10 to-corporate-accent/10 rounded-full opacity-30 animate-pulse"></div>
          <div className="absolute top-48 right-20 w-32 h-32 bg-gradient-to-br from-corporate-sky/10 to-corporate-blue/10 rounded-full opacity-40 animate-pulse delay-1000"></div>
          <div className="absolute bottom-32 left-1/4 w-48 h-48 bg-gradient-to-br from-corporate-blue/8 to-corporate-accent/8 rounded-full opacity-25 animate-pulse delay-2000"></div>
          
          {/* Professional grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(37,99,235,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(37,99,235,0.03)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
        </div>
      </section>

      {/* Professional Features Section */}
      <section className="section-corporate bg-background-primary">
        <div className="container-corporate">
          <div className="text-center mb-20">
            <h2 className="text-heading-2 mb-6">
              Why Choose <span className="text-corporate-blue">Nexus</span>?
            </h2>
            <p className="text-body-large max-w-4xl mx-auto">
              Built specifically for aviation professionals, Nexus ensures compliance, safety, and efficiency in every operation.
            </p>
          </div>
          
          <div className="grid-corporate-3">
            {/* Feature Cards */}
            <div className="card-corporate p-8 text-center hover-lift">
              <div className="text-4xl mb-6">🛡️</div>
              <h3 className="text-heading-4 mb-4">Regulatory Compliance</h3>
              <p className="text-body">Full compliance with EASA, FAA, ICAO, and local aviation authorities worldwide.</p>
            </div>
            
            <div className="card-corporate p-8 text-center hover-lift">
              <div className="text-4xl mb-6">✈️</div>
              <h3 className="text-heading-4 mb-4">Aviation-Specific</h3>
              <p className="text-body">Built by aviation professionals for aviation professionals. Every feature designed for MRO operations.</p>
            </div>
            
            <div className="card-corporate p-8 text-center hover-lift">
              <div className="text-4xl mb-6">🔒</div>
              <h3 className="text-heading-4 mb-4">Enterprise Security</h3>
              <p className="text-body">Multi-tenant architecture with row-level security and complete audit trails.</p>
            </div>
            
            <div className="card-corporate p-8 text-center hover-lift">
              <div className="text-4xl mb-6">📊</div>
              <h3 className="text-heading-4 mb-4">Real-time Analytics</h3>
              <p className="text-body">Live compliance monitoring, performance metrics, and regulatory reporting.</p>
            </div>
            
            <div className="card-corporate p-8 text-center hover-lift">
              <div className="text-4xl mb-6">🌐</div>
              <h3 className="text-heading-4 mb-4">Global Standards</h3>
              <p className="text-body">Support for international aviation standards and local regulatory requirements.</p>
            </div>
            
            <div className="card-corporate p-8 text-center hover-lift">
              <div className="text-4xl mb-6">🚀</div>
              <h3 className="text-heading-4 mb-4">Future-Ready</h3>
              <p className="text-body">Built with modern technology for scalability, performance, and continuous innovation.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Professional CTA Section */}
      <section className="section-corporate gradient-hero">
        <div className="container-corporate">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-heading-2 text-white mb-8">
              Ready to Transform Your Aviation Operations?
            </h2>
            <p className="text-body-large text-blue-100 mb-12">
              Join leading MROs and airlines who trust Nexus for your compliance and safety needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <button 
                className="btn-corporate text-lg px-12 py-6"
                onClick={() => setIsInvestorFormOpen(true)}
              >
                🚀 Get Started Today
              </button>
              <a href="/auth/signin" className="btn-corporate-secondary text-lg px-12 py-6">
                🔐 Access Nexus
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Database Connection Test Section */}
      <section className="section-corporate bg-gray-50">
        <div className="container-corporate">
          <div className="max-w-4xl mx-auto">
            <DatabaseTest />
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="bg-background-dark text-white py-16">
        <div className="container-corporate">
          <div className="grid-corporate-4">
            <div className="col-span-1 lg:col-span-2">
              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center justify-center bg-white rounded-full p-2">
                  <OptimizedImage
                    src="/nexus-logo.png"
                    alt="CloudHangar Nexus Logo"
                    width={32}
                    height={32}
                    className="rounded-full"
                    priority={true}
                    placeholder="empty"
                  />
                </div>
                <span className="text-heading-4 text-white">CloudHangar Nexus</span>
              </div>
              <p className="text-body text-gray-300 mb-6">
                The world&apos;s first end-to-end aviation compliance platform, transforming how MROs, airlines, and regulators manage safety and regulatory requirements.
              </p>
            </div>
            
            <div>
              <h3 className="text-heading-4 mb-6">Platform</h3>
              <ul className="space-y-3">
                <li><a href="#nexus" className="text-body text-gray-300 hover:text-white transition-colors">Nexus Platform</a></li>
                <li><a href="#compliance" className="text-body text-gray-300 hover:text-white transition-colors">Compliance</a></li>
                <li><a href="#safety" className="text-body text-gray-300 hover:text-white transition-colors">Safety Management</a></li>
                <li><a href="#quality" className="text-body text-gray-300 hover:text-white transition-colors">Quality Control</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-heading-4 mb-6">Company</h3>
              <ul className="space-y-3">
                <li><a href="#about" className="text-body text-gray-300 hover:text-white transition-colors">About</a></li>
                <li><a href="/investor" className="text-body text-gray-300 hover:text-white transition-colors">Investors</a></li>
                <li><a href="#contact" className="text-body text-gray-300 hover:text-white transition-colors">Contact</a></li>
                <li><a href="/auth/signin" className="text-body text-gray-300 hover:text-white transition-colors">Sign In</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-12 pt-8 text-center">
            <p className="text-body-small text-gray-400">
              &copy; 2024 CloudHangar. All rights reserved. Building the future of aviation compliance.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
