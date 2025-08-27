'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Employee {
  id: string
  employee_id: string
  name: string
  position: string
  department: string
  hire_date: string
  status: 'active' | 'on_leave' | 'terminated'
  manager: string
  location: string
  certifications: string[]
  next_review: string
  performance_rating: number
}

interface Training {
  id: string
  course_name: string
  instructor: string
  start_date: string
  end_date: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  participants: number
  max_participants: number
  category: 'safety' | 'technical' | 'compliance' | 'leadership'
}

export default function ManagementHRPage() {
  const router = useRouter()
  const [employees, setEmployees] = useState<Employee[]>([
    {
      id: '1',
      employee_id: 'EMP-001',
      name: 'Sarah Johnson',
      position: 'Senior Aircraft Mechanic',
      department: 'Maintenance',
      hire_date: '2020-03-15',
      status: 'active',
      manager: 'Mike Chen',
      location: 'Hangar A',
      certifications: ['A&P License', 'Boeing 737 Type Rating', 'Safety Training'],
      next_review: '2025-04-15',
      performance_rating: 4.8
    },
    {
      id: '2',
      employee_id: 'EMP-002',
      name: 'David Wilson',
      position: 'Flight Operations Manager',
      department: 'Flight Ops',
      hire_date: '2018-07-22',
      status: 'active',
      manager: 'Lisa Rodriguez',
      location: 'Operations Center',
      certifications: ['Commercial Pilot License', 'Flight Instructor', 'Management Training'],
      next_review: '2025-05-20',
      performance_rating: 4.6
    },
    {
      id: '3',
      employee_id: 'EMP-003',
      name: 'Emma Thompson',
      position: 'Quality Assurance Specialist',
      department: 'Quality',
      hire_date: '2021-11-08',
      status: 'active',
      manager: 'Robert Kim',
      location: 'Quality Office',
      certifications: ['ISO 9001 Auditor', 'AS9100 Training', 'Quality Management'],
      next_review: '2025-06-10',
      performance_rating: 4.9
    },
    {
      id: '4',
      employee_id: 'EMP-004',
      name: 'James Lee',
      position: 'Avionics Technician',
      department: 'Maintenance',
      hire_date: '2022-01-30',
      status: 'on_leave',
      manager: 'Mike Chen',
      location: 'Avionics Lab',
      certifications: ['Avionics Certification', 'Electronics Training'],
      next_review: '2025-07-15',
      performance_rating: 4.3
    },
    {
      id: '5',
      employee_id: 'EMP-005',
      name: 'Maria Garcia',
      position: 'Supply Chain Coordinator',
      department: 'Logistics',
      hire_date: '2019-09-12',
      status: 'active',
      manager: 'Lisa Rodriguez',
      location: 'Warehouse',
      certifications: ['Supply Chain Management', 'Inventory Control', 'Safety Training'],
      next_review: '2025-03-25',
      performance_rating: 4.5
    }
  ])

  const [trainings, setTrainings] = useState<Training[]>([
    {
      id: '1',
      course_name: 'Aircraft Safety Procedures',
      instructor: 'Capt. Robert Kim',
      start_date: '2025-02-15',
      end_date: '2025-02-16',
      status: 'scheduled',
      participants: 12,
      max_participants: 20,
      category: 'safety'
    },
    {
      id: '2',
      course_name: 'Boeing 737 Maintenance',
      instructor: 'Mike Chen',
      start_date: '2025-02-10',
      end_date: '2025-02-14',
      status: 'in_progress',
      participants: 8,
      max_participants: 10,
      category: 'technical'
    },
    {
      id: '3',
      course_name: 'Regulatory Compliance Update',
      instructor: 'Emma Thompson',
      start_date: '2025-01-28',
      end_date: '2025-01-28',
      status: 'completed',
      participants: 25,
      max_participants: 25,
      category: 'compliance'
    },
    {
      id: '4',
      course_name: 'Leadership Development',
      instructor: 'Lisa Rodriguez',
      start_date: '2025-03-01',
      end_date: '2025-03-03',
      status: 'scheduled',
      participants: 15,
      max_participants: 18,
      category: 'leadership'
    }
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100'
      case 'on_leave': return 'text-yellow-600 bg-yellow-100'
      case 'terminated': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getTrainingStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'text-blue-600 bg-blue-100'
      case 'in_progress': return 'text-yellow-600 bg-yellow-100'
      case 'completed': return 'text-green-600 bg-green-100'
      case 'cancelled': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'safety': return 'text-red-600 bg-red-100'
      case 'technical': return 'text-blue-600 bg-blue-100'
      case 'compliance': return 'text-purple-600 bg-purple-100'
      case 'leadership': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getRatingStars = (rating: number) => {
    const stars = []
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? 'text-yellow-400' : 'text-gray-300'}>
          ★
        </span>
      )
    }
    return stars
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Human Resources Management</h1>
              <p className="mt-2 text-gray-600">Manage employees, training programs, and HR operations</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => router.push('/management/hr/employees/new')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Employee
              </button>
              <button
                onClick={() => router.push('/management/hr/training/new')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Schedule Training
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Total Employees</h3>
                <p className="text-2xl font-bold text-blue-600">{employees.length}</p>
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
                <h3 className="text-lg font-medium text-gray-900">Active</h3>
                <p className="text-2xl font-bold text-green-600">
                  {employees.filter(e => e.status === 'active').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Training Courses</h3>
                <p className="text-2xl font-bold text-yellow-600">{trainings.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Avg Rating</h3>
                <p className="text-2xl font-bold text-purple-600">
                  {(employees.reduce((sum, e) => sum + e.performance_rating, 0) / employees.length).toFixed(1)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Employees Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Employee Directory</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Position
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Manager
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Performance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Next Review
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {employees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{employee.name}</div>
                        <div className="text-xs text-gray-500">{employee.employee_id}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.position}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                        {employee.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.manager}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <span className="mr-2">{getRatingStars(employee.performance_rating)}</span>
                        <span className="text-sm">{employee.performance_rating}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.next_review}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Training Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Training Programs</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Instructor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Enrollment
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {trainings.map((training) => (
                  <tr key={training.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="font-medium">{training.course_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {training.instructor}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div>{training.start_date}</div>
                        <div className="text-xs text-gray-500">to {training.end_date}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(training.category)}`}>
                        {training.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTrainingStatusColor(training.status)}`}>
                        {training.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="text-center">
                        <div>{training.participants}/{training.max_participants}</div>
                        <div className="text-xs text-gray-500">
                          {Math.round((training.participants / training.max_participants) * 100)}% full
                        </div>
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
