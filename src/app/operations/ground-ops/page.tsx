'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface GroundActivity {
  id: string
  activity_type: 'refueling' | 'catering' | 'cleaning' | 'baggage' | 'deicing' | 'maintenance'
  aircraft_tail: string
  flight_number: string
  location: string
  start_time: string
  estimated_duration: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'delayed'
  assigned_crew: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  notes?: string
}

export default function GroundOpsPage() {
  const router = useRouter()
  const [activities, setActivities] = useState<GroundActivity[]>([
    {
      id: '1',
      activity_type: 'refueling',
      aircraft_tail: 'A6-ABC',
      flight_number: 'NX-101',
      location: 'Gate A1',
      start_time: '2025-01-27T07:30:00Z',
      estimated_duration: '45m',
      status: 'completed',
      assigned_crew: 'Fuel Team Alpha',
      priority: 'high',
      notes: 'Standard refueling completed on time'
    },
    {
      id: '2',
      activity_type: 'catering',
      aircraft_tail: 'A6-DEF',
      flight_number: 'NX-102',
      location: 'Gate B3',
      start_time: '2025-01-27T13:30:00Z',
      estimated_duration: '30m',
      status: 'in_progress',
      assigned_crew: 'Catering Team Bravo',
      priority: 'medium',
      notes: 'Loading meals and beverages'
    },
    {
      id: '3',
      activity_type: 'cleaning',
      aircraft_tail: 'A6-GHI',
      flight_number: 'NX-103',
      location: 'Gate C2',
      start_time: '2025-01-27T11:00:00Z',
      estimated_duration: '25m',
      status: 'scheduled',
      assigned_crew: 'Cleaning Team Charlie',
      priority: 'low',
      notes: 'Standard cabin cleaning'
    },
    {
      id: '4',
      activity_type: 'deicing',
      aircraft_tail: 'A6-JKL',
      flight_number: 'NX-104',
      location: 'Deicing Bay 2',
      start_time: '2025-01-27T15:45:00Z',
      estimated_duration: '20m',
      status: 'delayed',
      assigned_crew: 'Deicing Team Delta',
      priority: 'critical',
      notes: 'Weather conditions require deicing'
    },
    {
      id: '5',
      activity_type: 'baggage',
      aircraft_tail: 'A6-MNO',
      flight_number: 'NX-105',
      location: 'Baggage Claim 4',
      start_time: '2025-01-27T16:00:00Z',
      estimated_duration: '40m',
      status: 'scheduled',
      assigned_crew: 'Baggage Team Echo',
      priority: 'medium',
      notes: 'Unloading passenger luggage'
    }
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'text-blue-600 bg-blue-100'
      case 'in_progress': return 'text-yellow-600 bg-yellow-100'
      case 'completed': return 'text-green-600 bg-green-100'
      case 'delayed': return 'text-orange-600 bg-orange-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'refueling': return '⛽'
      case 'catering': return '🍽️'
      case 'cleaning': return '🧹'
      case 'baggage': return '🧳'
      case 'deicing': return '❄️'
      case 'maintenance': return '🔧'
      default: return '📋'
    }
  }

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Ground Operations</h1>
              <p className="mt-2 text-gray-600">Monitor and manage ground support activities and crew assignments</p>
            </div>
            <button
              onClick={() => router.push('/operations/ground-ops/schedule')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Schedule Activity
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Scheduled</h3>
                <p className="text-2xl font-bold text-blue-600">
                  {activities.filter(a => a.status === 'scheduled').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">In Progress</h3>
                <p className="text-2xl font-bold text-yellow-600">
                  {activities.filter(a => a.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Delayed</h3>
                <p className="text-2xl font-bold text-orange-600">
                  {activities.filter(a => a.status === 'delayed').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Completed</h3>
                <p className="text-2xl font-bold text-green-600">
                  {activities.filter(a => a.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Activities Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Ground Activities</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Activity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aircraft
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Flight
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Crew
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activities.map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{getActivityIcon(activity.activity_type)}</span>
                        <span className="font-medium capitalize">{activity.activity_type.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {activity.aircraft_tail}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {activity.flight_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {activity.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(activity.start_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {activity.estimated_duration}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                        {activity.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(activity.priority)}`}>
                        {activity.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {activity.assigned_crew}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notes Section */}
        {activities.some(a => a.notes) && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Activity Notes</h3>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {activities.filter(a => a.notes).map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <span className="text-lg">{getActivityIcon(activity.activity_type)}</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">
                        {activity.activity_type.replace('_', ' ')} - {activity.aircraft_tail}
                      </div>
                      <div className="text-sm text-gray-600">{activity.notes}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
