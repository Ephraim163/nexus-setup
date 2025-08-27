import 'react'

declare module 'react' {
  interface StyleHTMLAttributes<T> {
    /** Enables styled-jsx scoping */
    jsx?: boolean
    /** Enables styled-jsx global styles */
    global?: boolean
  }
}

