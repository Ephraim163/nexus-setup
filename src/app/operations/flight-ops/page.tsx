'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Flight {
  id: string
  flight_number: string
  aircraft_tail: string
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  status: 'scheduled' | 'boarding' | 'departed' | 'arrived' | 'delayed' | 'cancelled'
  pilot: string
  co_pilot: string
  flight_time: string
  passengers: number
  cargo_weight: number
}

export default function FlightOpsPage() {
  const router = useRouter()
  const [flights, setFlights] = useState<Flight[]>([
    {
      id: '1',
      flight_number: 'NX-101',
      aircraft_tail: 'A6-ABC',
      origin: 'DXB',
      destination: 'LHR',
      departure_time: '2025-01-27T08:00:00Z',
      arrival_time: '2025-01-27T12:30:00Z',
      status: 'scheduled',
      pilot: 'Capt. Sarah Johnson',
      co_pilot: 'FO Mike Chen',
      flight_time: '4h 30m',
      passengers: 180,
      cargo_weight: 2500
    },
    {
      id: '2',
      flight_number: 'NX-102',
      aircraft_tail: 'A6-DEF',
      origin: 'LHR',
      destination: 'DXB',
      departure_time: '2025-01-27T14:00:00Z',
      arrival_time: '2025-01-27T22:30:00Z',
      status: 'boarding',
      pilot: 'Capt. David Wilson',
      co_pilot: 'FO Lisa Rodriguez',
      flight_time: '8h 30m',
      passengers: 165,
      cargo_weight: 3200
    },
    {
      id: '3',
      flight_number: 'NX-103',
      aircraft_tail: 'A6-GHI',
      origin: 'DXB',
      destination: 'JFK',
      departure_time: '2025-01-27T10:30:00Z',
      arrival_time: '2025-01-27T16:45:00Z',
      status: 'departed',
      pilot: 'Capt. Robert Kim',
      co_pilot: 'FO Emma Thompson',
      flight_time: '6h 15m',
      passengers: 195,
      cargo_weight: 2800
    },
    {
      id: '4',
      flight_number: 'NX-104',
      aircraft_tail: 'A6-JKL',
      origin: 'CDG',
      destination: 'DXB',
      departure_time: '2025-01-27T16:00:00Z',
      arrival_time: '2025-01-27T23:30:00Z',
      status: 'delayed',
      pilot: 'Capt. Maria Garcia',
      co_pilot: 'FO James Lee',
      flight_time: '7h 30m',
      passengers: 175,
      cargo_weight: 2100
    }
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'text-blue-600 bg-blue-100'
      case 'boarding': return 'text-yellow-600 bg-yellow-100'
      case 'departed': return 'text-green-600 bg-green-100'
      case 'arrived': return 'text-green-600 bg-green-100'
      case 'delayed': return 'text-orange-600 bg-orange-100'
      case 'cancelled': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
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
              <h1 className="text-3xl font-bold text-gray-900">Flight Operations</h1>
              <p className="mt-2 text-gray-600">Monitor flight schedules, status, and operational data</p>
            </div>
            <button
              onClick={() => router.push('/operations/flight-ops/schedule')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Schedule Flight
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
                  {flights.filter(f => f.status === 'scheduled').length}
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
                  {flights.filter(f => ['boarding', 'departed'].includes(f.status)).length}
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
                  {flights.filter(f => f.status === 'delayed').length}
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
                  {flights.filter(f => f.status === 'arrived').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Flights Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Flight Schedule</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Flight
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aircraft
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Route
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Departure
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Arrival
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Crew
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Load
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {flights.map((flight) => (
                  <tr key={flight.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {flight.flight_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {flight.aircraft_tail}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="text-center">
                        <div className="font-medium">{flight.origin} → {flight.destination}</div>
                        <div className="text-xs text-gray-500">{flight.flight_time}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(flight.departure_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(flight.arrival_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(flight.status)}`}>
                        {getStatusText(flight.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="text-xs">
                        <div>{flight.pilot}</div>
                        <div className="text-gray-500">{flight.co_pilot}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="text-center">
                        <div>{flight.passengers} pax</div>
                        <div className="text-xs text-gray-500">{flight.cargo_weight}kg</div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
