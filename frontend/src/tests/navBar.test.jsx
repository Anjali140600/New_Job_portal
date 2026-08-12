import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import axios from 'axios'
import Navbar from '../components/shared/Navbar'
import authReducer from '@/redux/authSlice'
import { toast } from 'sonner'

// Mock all required icons from lucide-react
vi.mock('lucide-react', () => ({
  LogOut: () => <svg data-testid="logout-icon" />,
  User2: () => <svg data-testid="user-icon" />,
}))

// Mock toast notifications
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

// Mock axios
vi.mock('axios')

describe('Navbar Component', () => {
  let store
  let user

  const mockUser = {
    fullname: 'John Doe',
    email: 'john@example.com',
    role: 'student',
    profile: {
      bio: 'Software Developer'
    }
  }

  beforeEach(() => {
    store = configureStore({
      reducer: {
        auth: authReducer
      },
      preloadedState: {
        auth: {
          user: mockUser,
          isLoading: false,
          error: null
        }
      }
    })

    user = userEvent.setup()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders logo correctly', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </Provider>
    )

    // Check for the logo text using a custom text matcher
    const logoElement = screen.getByText((content, element) => {
      const hasText = (node) => node.textContent === 'JobPortal'
      const elementHasText = hasText(element)
      const childrenDontHaveText = Array.from(element?.children || []).every(
        (child) => !hasText(child)
      )
      return elementHasText && childrenDontHaveText
    })
    expect(logoElement).toBeInTheDocument()
  })

  it('renders correct navigation links for student role', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </Provider>
    )

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Jobs' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse' })).toBeInTheDocument()
  })

  it('renders correct navigation links for recruiter role', () => {
    const recruiterStore = configureStore({
      reducer: {
        auth: authReducer
      },
      preloadedState: {
        auth: {
          user: { ...mockUser, role: 'recruiter' },
          isLoading: false,
          error: null
        }
      }
    })

    render(
      <Provider store={recruiterStore}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </Provider>
    )

    expect(screen.getByRole('link', { name: 'Companies' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Jobs' })).toBeInTheDocument()
  })

  it('shows login/signup buttons when user is not authenticated', () => {
    const unauthenticatedStore = configureStore({
      reducer: {
        auth: authReducer
      },
      preloadedState: {
        auth: {
          user: null,
          isLoading: false,
          error: null
        }
      }
    })

    render(
      <Provider store={unauthenticatedStore}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </Provider>
    )

    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Signup' })).toBeInTheDocument()
  })
})