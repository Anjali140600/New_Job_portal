import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import Jobs from '../components/Jobs'
import Job from '../components/Job'
import FilterCard from '../components/FilterCard'
import { setSearchedQuery } from '../redux/jobSlice'

// Mock Navbar
vi.mock('../components/shared/Navbar', () => ({
  default: () => <div data-testid="navbar">Navbar</div>
}))

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Bookmark: () => <svg data-testid="bookmark-icon" />,
  Circle: () => <svg data-testid="circle-icon" />
}))

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate
  }
})

describe('Jobs Components', () => {
  let store
  let user
  let dispatchMock

  const dummyJobs = [
    {
      _id: '1',
      title: 'Frontend Developer',
      company: { name: 'Tech Corp' },
      description: 'React experience required',
      position: 'Senior',
      jobType: 'Full-time',
      salary: '$100k',
      location: 'Bangalore',
      createdAt: new Date().toISOString()
    },
    {
      _id: '2',
      title: 'Backend Engineer',
      company: { name: 'Data Systems' },
      description: 'Node.js and database experience',
      position: 'Mid-level',
      jobType: 'Contract',
      salary: '$90k',
      location: 'Delhi NCR',
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ]

  beforeEach(() => {
    dispatchMock = vi.fn()
    
    // Proper mock setup that won't conflict
    vi.doMock('react-redux', async () => {
      const actual = await vi.importActual('react-redux')
      return {
        ...actual,
        useDispatch: () => dispatchMock
      }
    })

    store = configureStore({
      reducer: {
        job: (state = { allJobs: dummyJobs, searchedQuery: '' }, action) => {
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
    vi.restoreAllMocks()
  })

  describe('Jobs Page', () => {
    it('renders without crashing', () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Jobs />
          </MemoryRouter>
        </Provider>
      )
      expect(screen.getByTestId('navbar')).toBeInTheDocument()
    })

    it('displays all jobs when no search query', () => {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Jobs />
          </MemoryRouter>
        </Provider>
      )
      expect(screen.getByText('Tech Corp')).toBeInTheDocument()
      expect(screen.getByText('Data Systems')).toBeInTheDocument()
    })

    it('filters jobs based on search query', () => {
      store = configureStore({
        reducer: {
          job: () => ({ allJobs: dummyJobs, searchedQuery: 'frontend' })
        }
      })

      render(
        <Provider store={store}>
          <MemoryRouter>
            <Jobs />
          </MemoryRouter>
        </Provider>
      )
      expect(screen.getByText('Tech Corp')).toBeInTheDocument()
      expect(screen.queryByText('Data Systems')).not.toBeInTheDocument()
    })

    it('shows "Job not found" when no matches', () => {
      store = configureStore({
        reducer: {
          job: () => ({ allJobs: dummyJobs, searchedQuery: 'nonexistent' })
        }
      })

      render(
        <Provider store={store}>
          <MemoryRouter>
            <Jobs />
          </MemoryRouter>
        </Provider>
      )
      expect(screen.getByText('Job not found')).toBeInTheDocument()
    })
  })

  describe('Job Card', () => {
    it('renders job details correctly', () => {
      render(
        <MemoryRouter>
          <Job job={dummyJobs[0]} />
        </MemoryRouter>
      )
      expect(screen.getByText('Tech Corp')).toBeInTheDocument()
      expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
      expect(screen.getByTestId('bookmark-icon')).toBeInTheDocument()
    })
  })
})