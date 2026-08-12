// LatestJobs.test.jsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import LatestJobs from '../components/LatestJobs'

// Mock child component
vi.mock('../components/LatestJobCards', () => ({
  default: ({ job }) => <div data-testid="job-card">{job.company.name} - {job.title}</div>
}))

describe('LatestJobs Component', () => {
  let store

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
    store = configureStore({
      reducer: {
        job: () => ({ allJobs: dummyJobs })
      }
    })
  })

  it('should display all job cards', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <LatestJobs />
        </MemoryRouter>
      </Provider>
    )

    const jobCards = screen.getAllByTestId('job-card')
    expect(jobCards).toHaveLength(2)
    expect(screen.getByText('Tech Corp - Frontend Developer')).toBeInTheDocument()
    expect(screen.getByText('Data Systems - Backend Engineer')).toBeInTheDocument()
  })

  it('should display empty state when no jobs', () => {
    store = configureStore({
      reducer: {
        job: () => ({ allJobs: [] })
      }
    })

    render(
      <Provider store={store}>
        <MemoryRouter>
          <LatestJobs />
        </MemoryRouter>
      </Provider>
    )

    expect(screen.getByText(/no job available/i)).toBeInTheDocument()
  })
})