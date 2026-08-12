import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import axios from 'axios'
import Companies from '../components/admin/Companies'
import CompaniesTable from '../components/admin/CompaniesTable'
import useGetAllCompanies from '@/hooks/useGetAllCompanies'
import companyReducer from '@/redux/companySlice'
import authReducer from '@/redux/authSlice'

// Complete lucide-react mock with all required icons
vi.mock('lucide-react', async () => {
  const actual = await vi.importActual('lucide-react')
  return {
    ...actual,
    Edit2: () => <svg data-testid="edit-icon" />,
    MoreHorizontal: () => <svg data-testid="more-icon" />,
    LogOut: () => <svg data-testid="logout-icon" />,
    Bookmark: () => <svg data-testid="bookmark-icon" />,
    Circle: () => <svg data-testid="circle-icon" />
  }
})

// Mock the custom hook
vi.mock('@/hooks/useGetAllCompanies', () => ({
  default: vi.fn()
}))

// Mock react-router-dom
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/' })
  }
})

describe('Companies Components', () => {
  let store
  let user

  const mockCompanies = [
    {
      _id: '1',
      name: 'Tech Corp',
      logo: 'tech-logo.png',
      createdAt: '2023-01-01T00:00:00Z'
    },
    {
      _id: '2',
      name: 'Data Systems',
      logo: 'data-logo.png',
      createdAt: '2023-02-01T00:00:00Z'
    }
  ]

  beforeEach(() => {
    // Mock axios
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: { success: true, companies: mockCompanies }
    })

    // Configure store with both company and auth reducers
    store = configureStore({
      reducer: {
        company: companyReducer,
        auth: authReducer
      },
      preloadedState: {
        auth: {
          user: {
            name: 'Test User',
            email: 'test@example.com',
            role: 'admin'
          },
          isLoading: false,
          error: null
        },
        company: {
          companies: mockCompanies,
          searchCompanyByText: '',
          singleCompany: null
        }
      }
    })

    // Mock the hook
    useGetAllCompanies.mockImplementation(() => ({
      companies: mockCompanies,
      loading: false,
      error: null
    }))

    user = userEvent.setup()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Companies Page', () => {
    it('renders without crashing', () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Companies />
          </MemoryRouter>
        </Provider>
      )
      expect(screen.getByPlaceholderText('Filter by name')).toBeInTheDocument()
      expect(screen.getByText('New Company')).toBeInTheDocument()
    })

    it('filters companies based on search input', async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Companies />
          </MemoryRouter>
        </Provider>
      )

      const searchInput = screen.getByPlaceholderText('Filter by name')
      await user.type(searchInput, 'Tech')

      // Verify the search text was set in Redux
      expect(store.getState().company.searchCompanyByText).toBe('Tech')
    })

    it('navigates to create company page', async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Companies />
          </MemoryRouter>
        </Provider>
      )

      await user.click(screen.getByText('New Company'))
      expect(mockNavigate).toHaveBeenCalledWith('/admin/companies/create')
    })
  })

  describe('CompaniesTable', () => {
    it('displays all companies', () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <CompaniesTable companies={mockCompanies} />
          </MemoryRouter>
        </Provider>
      )

      expect(screen.getByText('Tech Corp')).toBeInTheDocument()
      expect(screen.getByText('Data Systems')).toBeInTheDocument()
      expect(screen.getByText('2023-01-01')).toBeInTheDocument()
    })

    it('filters companies based on search text', () => {
      // Create a new store with search text pre-set
      const testStore = configureStore({
        reducer: {
          company: companyReducer,
          auth: authReducer
        },
        preloadedState: {
          auth: {
            user: {
              name: 'Test User',
              email: 'test@example.com',
              role: 'admin'
            }
          },
          company: {
            companies: mockCompanies,
            searchCompanyByText: 'Tech'
          }
        }
      })

      render(
        <Provider store={testStore}>
          <MemoryRouter>
            <CompaniesTable />
          </MemoryRouter>
        </Provider>
      )

      expect(screen.getByText('Tech Corp')).toBeInTheDocument()
      expect(screen.queryByText('Data Systems')).not.toBeInTheDocument()
    })

    it('navigates to edit page', async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <CompaniesTable companies={mockCompanies} />
          </MemoryRouter>
        </Provider>
      )

      await user.click(screen.getAllByTestId('more-icon')[0])
      await user.click(screen.getByText('Edit'))
      expect(mockNavigate).toHaveBeenCalledWith('/admin/companies/1')
    })
  })
})