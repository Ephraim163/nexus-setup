'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface FinancialMetric {
  id: string
  metric_name: string
  current_value: number
  previous_value: number
  target_value: number
  unit: string
  trend: 'up' | 'down' | 'stable'
  change_percentage: number
  category: 'revenue' | 'costs' | 'profitability' | 'efficiency'
}

interface BudgetItem {
  id: string
  category: string
  allocated: number
  spent: number
  remaining: number
  utilization_percentage: number
  status: 'under_budget' | 'on_budget' | 'over_budget'
}

export default function ManagementFinancePage() {
  const router = useRouter()
  const [financialMetrics, setFinancialMetrics] = useState<FinancialMetric[]>([
    {
      id: '1',
      metric_name: 'Monthly Revenue',
      current_value: 2850000,
      previous_value: 2720000,
      target_value: 3000000,
      unit: 'USD',
      trend: 'up',
      change_percentage: 4.8,
      category: 'revenue'
    },
    {
      id: '2',
      metric_name: 'Operating Costs',
      current_value: 1850000,
      previous_value: 1780000,
      target_value: 1800000,
      unit: 'USD',
      trend: 'up',
      change_percentage: 3.9,
      category: 'costs'
    },
    {
      id: '3',
      metric_name: 'Net Profit Margin',
      current_value: 35.1,
      previous_value: 34.6,
      target_value: 36.0,
      unit: '%',
      trend: 'up',
      change_percentage: 1.4,
      category: 'profitability'
    },
    {
      id: '4',
      metric_name: 'Cost per Flight Hour',
      current_value: 1250,
      previous_value: 1280,
      target_value: 1200,
      unit: 'USD',
      trend: 'down',
      change_percentage: -2.3,
      category: 'efficiency'
    },
    {
      id: '5',
      metric_name: 'Aircraft Utilization',
      current_value: 78.5,
      previous_value: 76.2,
      target_value: 80.0,
      unit: '%',
      trend: 'up',
      change_percentage: 3.0,
      category: 'efficiency'
    },
    {
      id: '6',
      metric_name: 'Maintenance Cost Ratio',
      current_value: 12.3,
      previous_value: 13.1,
      target_value: 12.0,
      unit: '%',
      trend: 'down',
      change_percentage: -6.1,
      category: 'costs'
    }
  ])

  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([
    {
      id: '1',
      category: 'Aircraft Maintenance',
      allocated: 500000,
      spent: 385000,
      remaining: 115000,
      utilization_percentage: 77.0,
      status: 'under_budget'
    },
    {
      id: '2',
      category: 'Fuel & Operations',
      allocated: 800000,
      spent: 795000,
      remaining: 5000,
      utilization_percentage: 99.4,
      status: 'on_budget'
    },
    {
      id: '3',
      category: 'Personnel',
      allocated: 1200000,
      spent: 1185000,
      remaining: 15000,
      utilization_percentage: 98.8,
      status: 'under_budget'
    },
    {
      id: '4',
      category: 'Parts & Supplies',
      allocated: 300000,
      spent: 315000,
      remaining: -15000,
      utilization_percentage: 105.0,
      status: 'over_budget'
    },
    {
      id: '5',
      category: 'Training & Development',
      allocated: 150000,
      spent: 125000,
      remaining: 25000,
      utilization_percentage: 83.3,
      status: 'under_budget'
    }
  ])

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↗️'
      case 'down': return '↘️'
      case 'stable': return '→'
      default: return '→'
    }
  }

  const getTrendColor = (trend: string, category: string) => {
    if (category === 'costs') {
      return trend === 'down' ? 'text-green-600' : 'text-red-600'
    }
    return trend === 'up' ? 'text-green-600' : 'text-red-600'
  }

  const getBudgetStatusColor = (status: string) => {
    switch (status) {
      case 'under_budget': return 'text-green-600 bg-green-100'
      case 'on_budget': return 'text-blue-600 bg-blue-100'
      case 'over_budget': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Financial Management</h1>
              <p className="mt-2 text-gray-600">Monitor financial KPIs, budget utilization, and performance metrics</p>
            </div>
            <button
              onClick={() => router.push('/management/finance/reports')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Generate Report
            </button>
          </div>
        </div>

        {/* Financial Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {financialMetrics.map((metric) => (
            <div key={metric.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">{metric.metric_name}</h3>
                <span className={`text-2xl ${getTrendColor(metric.trend, metric.category)}`}>
                  {getTrendIcon(metric.trend)}
                </span>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold text-gray-900">
                    {metric.unit === 'USD' ? formatCurrency(metric.current_value) : `${metric.current_value}${metric.unit}`}
                  </span>
                  <span className={`text-sm font-medium ${
                    metric.trend === 'up' && metric.category !== 'costs' || metric.trend === 'down' && metric.category === 'costs'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {metric.change_percentage > 0 ? '+' : ''}{metric.change_percentage}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Previous: {metric.unit === 'USD' ? formatCurrency(metric.previous_value) : `${metric.previous_value}${metric.unit}`}</span>
                  <span>Target: {metric.unit === 'USD' ? formatCurrency(metric.target_value) : `${metric.target_value}${metric.unit}`}</span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      metric.current_value >= metric.target_value ? 'bg-green-500' : 'bg-yellow-500'
                    }`}
                    style={{ 
                      width: `${Math.min((metric.current_value / metric.target_value) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Budget Utilization */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Budget Utilization</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Allocated
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Spent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Remaining
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Utilization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {budgetItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.allocated)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.spent)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className={item.remaining < 0 ? 'text-red-600' : 'text-gray-900'}>
                        {formatCurrency(item.remaining)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <div className="w-20 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className={`h-2 rounded-full ${
                              item.utilization_percentage <= 100 ? 'bg-green-500' : 'bg-red-500'
                            }`}
                            style={{ 
                              width: `${Math.min(item.utilization_percentage, 100)}%` 
                            }}
                          ></div>
                        </div>
                        <span className={item.utilization_percentage > 100 ? 'text-red-600' : 'text-gray-900'}>
                          {formatPercentage(item.utilization_percentage)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getBudgetStatusColor(item.status)}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Total Budget</h4>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {formatCurrency(budgetItems.reduce((sum, item) => sum + item.allocated, 0))}
            </div>
            <p className="text-sm text-gray-500">Allocated across all categories</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Total Spent</h4>
            <div className="text-3xl font-bold text-green-600 mb-2">
              {formatCurrency(budgetItems.reduce((sum, item) => sum + item.spent, 0))}
            </div>
            <p className="text-sm text-gray-500">Actual spending to date</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Overall Utilization</h4>
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {formatPercentage(
                (budgetItems.reduce((sum, item) => sum + item.spent, 0) / 
                 budgetItems.reduce((sum, item) => sum + item.allocated, 0)) * 100
              )}
            </div>
            <p className="text-sm text-gray-500">Budget utilization rate</p>
          </div>
        </div>
      </div>
    </div>
  )
}
