import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import axios from 'axios'
import useGetAllCompanies from '@/hooks/useGetAllCompanies'

describe('useGetAllCompanies hook', () => {
  let store

  const mockCompanies = [
    { _id: '1', name: 'Tech Corp' },
    { _id: '2', name: 'Data Systems' }
  ]

  beforeEach(() => {
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: { success: true, companies: mockCompanies }
    })

    store = configureStore({
      reducer: {
        company: (state = { companies: [] }, action) => {
          if (action.type === 'company/setCompanies') {
            return { ...state, companies: action.payload }
          }
          return state
        }
      }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches and returns companies', async () => {
    const wrapper = ({ children }) => (
      <Provider store={store}>
        {children}
      </Provider>
    )

    const { result } = renderHook(() => useGetAllCompanies(), { wrapper })

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/get'),
        { withCredentials: true }
      )
      expect(result.current).toEqual(mockCompanies)
    })
  })
})