'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeftIcon } from '@heroicons/react/24/outline'

interface BackNavigationProps {
  href?: string
  label?: string
  showIcon?: boolean
}

export default function BackNavigation({ 
  href = '/dashboard', 
  label = 'Back to Dashboard',
  showIcon = true 
}: BackNavigationProps) {
  const router = useRouter()

  const handleBack = () => {
    router.push(href)
  }

  return (
    <div className="mb-6">
      <button
        onClick={handleBack}
        className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
      >
        {showIcon && (
          <ChevronLeftIcon className="w-4 h-4 mr-1" />
        )}
        {label}
      </button>
    </div>
  )
}
