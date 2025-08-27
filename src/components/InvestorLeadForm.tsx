'use client';

import { useState } from 'react';
import { createSupabaseClient } from '@/lib/supabase-client';

interface InvestorLeadFormProps {
  isOpen: boolean;
  onClose: () => void;
  type?: 'investor' | 'demo'; // Add type prop to distinguish between investor leads and demo requests
}

export default function InvestorLeadForm({ isOpen, onClose, type = 'investor' }: InvestorLeadFormProps) {
  const [formData, setFormData] = useState({
    investor_name: '',
    company: '',
    email: '',
    phone: '',
    investment_interest: 'general',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error' | 'duplicate' | 'duplicate_email' | 'duplicate_name'>('idle');
  
  // Supabase client is created lazily inside submit handler after env checks

  // Dynamic content based on form type
  const isDemoRequest = type === 'demo';
  const formTitle = isDemoRequest ? 'Request Demo' : 'Investor Interest';
  const submitButtonText = isDemoRequest ? 'Request Demo' : 'Submit Interest';
  const successMessage = isDemoRequest 
    ? 'Thank you! We\'ll be in touch soon to schedule your demo.' 
    : 'Thank you! We\'ll be in touch soon.';
  const footerMessage = isDemoRequest
    ? 'We\'ll get back to you within 24 hours to schedule your personalized demo.'
    : 'We\'ll get back to you within 24 hours to discuss investment opportunities.';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Check if Supabase is properly configured
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      console.log('🔍 Debug: Environment variables check:', {
        supabaseUrl: supabaseUrl || 'MISSING',
        supabaseKey: supabaseKey ? `${supabaseKey.substring(0, 20)}...` : 'MISSING',
        hasUrl: !!supabaseUrl,
        hasKey: !!supabaseKey
      });
      
      if (!supabaseUrl || !supabaseKey) {
        const errorMsg = `Missing Supabase environment variables: ${!supabaseUrl ? 'URL' : ''}${!supabaseUrl && !supabaseKey ? ' and ' : ''}${!supabaseKey ? 'API Key' : ''}`;
        console.error('❌ Configuration Error:', errorMsg);
        console.error('💡 Solution: Create a .env.local file with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY');
        setSubmitStatus('error');
        return;
      }

      console.log('✅ Supabase configured, attempting to connect...');
      const supabase = createSupabaseClient();
      
      // Check for existing investor with same name or email
      console.log('🔍 Checking for existing investor...');
      const { data: existingLeads, error: checkError } = await supabase
        .from('leads')
        .select('id, investor_name, email, created_at')
        .or(`investor_name.eq.${formData.investor_name},email.eq.${formData.email}`)
        .eq('lead_type', 'investor');
      
      if (checkError) {
        console.error('❌ Error checking for existing leads:', checkError);
        setSubmitStatus('error');
        return;
      }
      
      if (existingLeads && existingLeads.length > 0) {
        console.log('⚠️ Found existing leads:', existingLeads);
        
        // Check if it's the same person (same name AND email)
        const duplicateInvestor = existingLeads.find(lead => 
          lead.investor_name.toLowerCase() === formData.investor_name.toLowerCase() &&
          lead.email.toLowerCase() === formData.email.toLowerCase()
        );
        
        if (duplicateInvestor) {
          const existingDate = new Date(duplicateInvestor.created_at).toLocaleDateString();
          console.log('❌ Duplicate investor found:', duplicateInvestor);
          setSubmitStatus('duplicate');
          setIsSubmitting(false);
          return;
        }
        
        // Check if email is already registered
        const duplicateEmail = existingLeads.find(lead => 
          lead.email.toLowerCase() === formData.email.toLowerCase()
        );
        
        if (duplicateEmail) {
          console.log('⚠️ Email already registered:', duplicateEmail);
          setSubmitStatus('duplicate_email');
          setIsSubmitting(false);
          return;
        }
        
        // Check if name is already registered
        const duplicateName = existingLeads.find(lead => 
          lead.investor_name.toLowerCase() === formData.investor_name.toLowerCase()
        );
        
        if (duplicateName) {
          console.log('⚠️ Name already registered:', duplicateName);
          setSubmitStatus('duplicate_name');
          setIsSubmitting(false);
          return;
        }
      }
      
      // Test basic network connectivity first
      console.log('🌐 Testing network connectivity...');
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (supabaseUrl) {
          const url = new URL(supabaseUrl);
          const hostname = url.hostname;
          console.log(`📡 Testing connection to: ${hostname}`);
          
          // Simple fetch test to see if we can reach the domain
          try {
            const response = await fetch(`https://${hostname}/rest/v1/`, {
              method: 'HEAD',
              headers: {
                'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
                'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''}`
              }
            });
            console.log(`✅ Network connectivity test: ${response.status} ${response.statusText}`);
          } catch (fetchError) {
            console.log(`⚠️ Network connectivity test failed: ${fetchError}`);
            console.log('💡 This might indicate a network or firewall issue');
          }
        }
      } catch (networkError) {
        console.log(`⚠️ Network test setup failed: ${networkError}`);
      }
      
      // Test the connection first - more comprehensive testing
      try {
        console.log('🌐 Testing Supabase connection step by step...');
        
        // Test 1: Basic ping to see if we can reach Supabase
        console.log('📡 Step 1: Testing basic connectivity...');
        const { error: pingError } = await supabase
          .from('leads')
          .select('count')
          .limit(1);
        
        if (pingError) {
          console.error('❌ Step 1 FAILED - Basic connectivity test:', pingError);
          console.error('📋 Error details:', {
            message: pingError.message,
            details: pingError.details,
            hint: pingError.hint,
            code: pingError.code
          });
          
          // Provide specific guidance based on error codes
          if (pingError.code === '42P01') {
            console.error('💡 The &quot;leads&quot; table does not exist. Run the SQL script from SETUP_GUIDE.md');
          } else if (pingError.code === '42501') {
            console.error('💡 Permission denied. Check RLS policies in Supabase dashboard');
          } else if (pingError.code === '08001') {
            console.error('💡 Connection refused. Check if your Supabase project is active and URL is correct');
          } else if (pingError.code === '28000') {
            console.error('💡 Authentication failed. Check if your API key is correct');
          } else if (pingError.code === '3D000') {
            console.error('💡 Database does not exist. Check if your Supabase project is properly set up');
          }
        } else {
          console.log('✅ Step 1 PASSED - Basic connectivity successful');
        }
        
        // Test 2: Try to get project info (this should work even without tables)
        console.log('📡 Step 2: Testing project access...');
        try {
          const { error: projectError } = await supabase
            .rpc('version');
          
          if (projectError) {
            console.log('⚠️ Step 2: Could not get project version (this is normal for some setups)');
          } else {
            console.log('✅ Step 2 PASSED - Project access confirmed');
          }
        } catch {
          console.log('⚠️ Step 2: Project version check failed (this is normal for some setups)');
        }
        
      } catch (testError) {
        console.error('❌ Database connection test error:', testError);
        console.error('📋 This suggests a fundamental connection issue');
        console.error('💡 Check:');
        console.error('   - Your Supabase project is active');
        console.error('   - Your environment variables are correct');
        console.error('   - Your network can reach Supabase');
      }

      const { error } = await supabase
        .from('leads')
        .insert([
          {
            ...formData,
            lead_type: isDemoRequest ? 'demo' : 'investor',
            source: 'website',
            created_at: new Date().toISOString(),
            status: 'new'
          }
        ]);

      if (error) {
        console.error('❌ Error submitting lead:', error);
        console.error('📋 Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        
        // Provide specific error messages based on error codes
        if (error.code === '42P01') {
          console.error('💡 The &quot;leads&quot; table does not exist. Run the SQL script from SETUP_GUIDE.md');
        } else if (error.code === '42501') {
          console.error('💡 Permission denied. Check RLS policies in Supabase dashboard');
        } else if (error.code === '23505') {
          console.error('💡 Duplicate entry. This email might already be in the system');
        }
        
        setSubmitStatus('error');
      } else {
        console.log('✅ Lead submitted successfully!');
        setSubmitStatus('success');
        setFormData({
          investor_name: '',
          company: '',
          email: '',
          phone: '',
          investment_interest: 'general',
          message: ''
        });
        // Close form after 2 seconds on success
        setTimeout(() => {
          onClose();
          setSubmitStatus('idle');
        }, 2000);
      }
    } catch (error) {
      console.error('❌ Unexpected error submitting lead:', error);
      console.error('📋 Error type:', typeof error);
      console.error('📋 Error constructor:', error?.constructor?.name);
      console.error('📋 Error message:', (error as Error)?.message);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    // Clear duplicate status when user starts typing
    if (submitStatus !== 'idle' && submitStatus !== 'success') {
      setSubmitStatus('idle');
    }
    
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900">{formTitle}</h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Success/Error Messages */}
          {submitStatus === 'success' && (
            <div className="mb-6 p-4 bg-green-100 border border-green-300 rounded-lg">
              <p className="text-green-800 font-medium">{successMessage}</p>
            </div>
          )}

          {submitStatus === 'duplicate' && (
            <div className="mb-6 p-4 bg-yellow-100 border border-yellow-300 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-yellow-800 font-medium mb-2">You&apos;re already registered!</p>
                  <p className="text-yellow-700 text-sm">
                    We already have a lead from you. Our team will be in touch soon.
                  </p>
                </div>
                <button
                  onClick={() => setSubmitStatus('idle')}
                  className="text-yellow-600 hover:text-yellow-800 ml-4"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {submitStatus === 'duplicate_email' && (
            <div className="mb-6 p-4 bg-yellow-100 border border-yellow-300 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-yellow-800 font-medium mb-2">Email already registered!</p>
                  <p className="text-yellow-700 text-sm">
                    This email address is already in our system. Please use a different email or contact us directly.
                  </p>
                </div>
                <button
                  onClick={() => setSubmitStatus('idle')}
                  className="text-yellow-600 hover:text-yellow-800 ml-4"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {submitStatus === 'duplicate_name' && (
            <div className="mb-6 p-4 bg-yellow-100 border border-yellow-300 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-yellow-800 font-medium mb-2">Name already registered!</p>
                  <p className="text-yellow-700 text-sm">
                    We already have a lead with this name. Please use a different name or contact us directly.
                  </p>
                </div>
                <button
                  onClick={() => setSubmitStatus('idle')}
                  className="text-yellow-600 hover:text-yellow-800 ml-4"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded-lg">
              <p className="text-red-800 font-medium mb-2">Something went wrong. Please try again.</p>
              <p className="text-red-700 text-sm">
                Check the browser console for detailed error information. 
                You may need to set up your Supabase project first - see SETUP_GUIDE.md for instructions.
              </p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="investor_name" className="block text-sm font-medium text-slate-700 mb-2">
                Investor Name *
              </label>
              <input
                type="text"
                id="investor_name"
                name="investor_name"
                value={formData.investor_name}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-2">
                Company *
              </label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="Company name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="your.email@company.com"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div>
              <label htmlFor="investment_interest" className="block text-sm font-medium text-slate-700 mb-2">
                Investment Interest
              </label>
              <select
                id="investment_interest"
                name="investment_interest"
                value={formData.investment_interest}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
              >
                <option value="general">General Investment Interest</option>
                <option value="seed">Seed Round</option>
                <option value="series_a">Series A</option>
                <option value="series_b">Series B</option>
                <option value="strategic">Strategic Investment</option>
                <option value="partnership">Partnership Opportunity</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-slate-700 mb-2">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="Tell us about your investment interests..."
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {isSubmitting ? 'Submitting...' : submitButtonText}
              </button>
            </div>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">{footerMessage}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
