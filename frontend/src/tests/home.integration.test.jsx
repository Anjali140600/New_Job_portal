import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, cleanup, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import axios from 'axios'
import Home from '../components/Home'
import HeroSection from '../components/HeroSection'

// Mock child components
vi.mock('../components/shared/Navbar', () => ({ 
  default: () => <div data-testid="navbar">Navbar</div> 
}))

vi.mock('../components/shared/Footer', () => ({ 
  default: () => <div data-testid="footer">Footer</div> 
}))

vi.mock('../components/CategoryCarousel', () => ({ 
  default: () => <div data-testid="category-carousel">CategoryCarousel</div> 
}))

// Mock LatestJobCards component
vi.mock('../components/LatestJobCards', () => ({
  default: ({ job }) => (
    <div data-testid="job-card">
      <h3>{job.company.name}</h3>
      <p>{job.title}</p>
    </div>
  )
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

describe('Home Page Integration', () => {
  let store
  let user
  let axiosGetSpy

  const dummyJobs = [
    {
      _id: '1',
      title: 'Frontend Developer',
      company: { name: 'Tech Corp' },
      description: 'React experience required',
      position: 'Senior',
      jobType: 'Full-time',
      salary: '$100k'
    },
    {
      _id: '2',
      title: 'Backend Engineer',
      company: { name: 'Data Systems' },
      description: 'Node.js and database experience',
      position: 'Mid-level',
      jobType: 'Contract',
      salary: '$90k'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock axios.get to return our dummy jobs
    axiosGetSpy = vi.spyOn(axios, 'get').mockResolvedValue({
      data: { success: true, jobs: dummyJobs }
    })
    
    store = configureStore({
      reducer: {
        auth: () => ({ user: null }),
        job: (state = { allJobs: [], searchedQuery: '' }, action) => {
          if (action.type === 'job/setAllJobs') {
            return { ...state, allJobs: action.payload }
          }
          if (action.type === 'job/setSearchedQuery') {
            return { ...state, searchedQuery: action.payload }
          }
          return state
        }
      }
    })

    user = userEvent.setup()
  })

  afterEach(() => {
    cleanup()
    axiosGetSpy.mockRestore()
  })

  it('should render all main components without errors', async () => {
    await act(async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Home />
          </MemoryRouter>
        </Provider>
      )
    })

    expect(screen.getByTestId('navbar')).toBeInTheDocument()
    expect(screen.getByTestId('footer')).toBeInTheDocument()
    expect(screen.getByText(/Search, Apply &/i)).toBeInTheDocument()
    expect(screen.getByTestId('category-carousel')).toBeInTheDocument()
  })

  it('should fetch jobs on mount and update Redux store', async () => {
    await act(async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Home />
          </MemoryRouter>
        </Provider>
      )
    })

    await waitFor(() => {
      // Verify axios was called with correct parameters
      expect(axiosGetSpy).toHaveBeenCalledWith(
        expect.stringContaining('/get'),
        {
          params: { keyword: '' },
          withCredentials: true
        }
      )
      
      // Verify Redux store was updated
      expect(store.getState().job.allJobs).toEqual(dummyJobs)
    }, { timeout: 5000 }) // Increased timeout
  })

  it('should handle search from HeroSection', async () => {
    store = configureStore({
      reducer: {
        auth: () => ({ user: null }),
        job: (state = { searchedQuery: '' }, action) => {
          if (action.type === 'job/setSearchedQuery') {
            return { ...state, searchedQuery: action.payload }
          }
          return state
        }
      }
    })

    await act(async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <HeroSection />
          </MemoryRouter>
        </Provider>
      )
    })

    const input = screen.getByPlaceholderText('Find your dream job')
    const searchButton = screen.getByRole('button')

    await act(async () => {
      await user.type(input, 'developer')
      await user.click(searchButton)
    })
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/browse')
      expect(store.getState().job.searchedQuery).toBe('developer')
    })
  })

  it('should display job cards through LatestJobs component', async () => {
    // Set initial state with jobs already loaded
    store = configureStore({
      reducer: {
        auth: () => ({ user: null }),
        job: () => ({ 
          allJobs: dummyJobs,
          searchedQuery: ''
        })
      }
    })

    await act(async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Home />
          </MemoryRouter>
        </Provider>
      )
    })

    await waitFor(() => {
      const jobCards = screen.getAllByTestId('job-card')
      expect(jobCards).toHaveLength(2)
      expect(screen.getByText('Tech Corp')).toBeInTheDocument()
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
      expect(screen.getByText('Data Systems')).toBeInTheDocument()
      expect(screen.getByText('Backend Engineer')).toBeInTheDocument()
    })
  })

  it('should redirect recruiters to admin page', async () => {
    store = configureStore({
      reducer: {
        auth: () => ({ user: { role: 'recruiter' } }),
        job: () => ({ allJobs: dummyJobs })
      }
    })

    await act(async () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Home />
          </MemoryRouter>
        </Provider>
      )
    })

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin/companies')
    })
  })
})