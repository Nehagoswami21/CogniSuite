import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../src/App'

describe('App', () => {
  it('renders CogniSuite title', () => {
    render(<App />)
    expect(screen.getByText('CogniSuite')).toBeInTheDocument()
  })

  it('renders sidebar navigation', () => {
    render(<App />)
    expect(screen.getByText('Data Generator')).toBeInTheDocument()
    expect(screen.getByText('Doc Inspector')).toBeInTheDocument()
    expect(screen.getByText('Code Analyzer')).toBeInTheDocument()
  })
})