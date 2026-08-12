import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { MemoryRouter } from 'react-router-dom'
import HeroSection from '../components/HeroSection'

// Mock the jobSlice reducer
const mockJobSlice = {
  reducer: (state = {}, action) => {
    if (action.type === 'job/setSearchedQuery') {
      return { ...state, searchedQuery: action.payload }
    }
    return state
  }
}

// Mock the store
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      job: mockJobSlice.reducer
    },
    preloadedState: initialState
  })
}

// Mock the navigate function
const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('HeroSection', () => {
  it('renders correctly', () => {
    const store = createMockStore()
    
    render(
      <Provider store={store}>
        <MemoryRouter>
          <HeroSection />
        </MemoryRouter>
      </Provider>
    )

    // Check for the main heading parts
    expect(screen.getByText(/Search, Apply &/i)).toBeInTheDocument()
    expect(screen.getByText(/Get Your/i)).toBeInTheDocument()
    expect(screen.getByText(/Dream Jobs/i)).toBeInTheDocument()
    
    // Check for the tagline
    expect(screen.getByText(/No. 1 Job Hunt Website/i)).toBeInTheDocument()
    
    // Check for the description - using a more flexible text matcher
    const description = screen.getByText((content, element) => {
      return element.tagName.toLowerCase() === 'p' && 
        /Our job portal doesn['’]t just connect you with opportunities/i.test(content)
    })
    expect(description).toBeInTheDocument()
    
    // Check for the input field
    expect(screen.getByPlaceholderText(/Find your dream job/i)).toBeInTheDocument()
    
    // Check for the search button
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('updates query state when input changes', () => {
    const store = createMockStore()
    
    render(
      <Provider store={store}>
        <MemoryRouter>
          <HeroSection />
        </MemoryRouter>
      </Provider>
    )

    const input = screen.getByPlaceholderText(/Find your dream job/i)
    fireEvent.change(input, { target: { value: 'developer' } })
    
    expect(input.value).toBe('developer')
  })

  it('dispatches setSearchedQuery and navigates on button click', () => {
    const store = createMockStore()
    const dispatchSpy = vi.spyOn(store, 'dispatch')
    
    render(
      <Provider store={store}>
        <MemoryRouter>
          <HeroSection />
        </MemoryRouter>
      </Provider>
    )

    const input = screen.getByPlaceholderText(/Find your dream job/i)
    fireEvent.change(input, { target: { value: 'developer' } })
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(dispatchSpy).toHaveBeenCalledWith({
      type: 'job/setSearchedQuery',
      payload: 'developer'
    })
    
    expect(mockNavigate).toHaveBeenCalledWith('/browse')
  })

  it('dispatches empty query if input is empty', () => {
    const store = createMockStore()
    const dispatchSpy = vi.spyOn(store, 'dispatch')
    
    render(
      <Provider store={store}>
        <MemoryRouter>
          <HeroSection />
        </MemoryRouter>
      </Provider>
    )

    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(dispatchSpy).toHaveBeenCalledWith({
      type: 'job/setSearchedQuery',
      payload: ''
    })
    
    expect(mockNavigate).toHaveBeenCalledWith('/browse')
  })
})