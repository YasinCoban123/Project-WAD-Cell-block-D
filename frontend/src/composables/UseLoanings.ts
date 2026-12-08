import { ref } from 'vue'
import type { Loan } from '../types/Loan'
import { useAPI } from './UseAPI'

const loans = ref<Loan[]>([])
const error = ref<string | null>(null)

export function useLoanings() {
  const { request } = useAPI()

  async function addLoan(userId: number, toolId: number) {
    error.value = null
    try {
      const saved = await request<Loan>('/api/loans', {
        method: 'POST',
        body: JSON.stringify({ userId, toolId }),
      })
      loans.value.push(saved)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An unknown error occurred'
    }
  }

  async function returnLoan(id: number, conditionNote: string) {
    error.value = null
    try {
      const updated = await request<Loan>(`/api/loans/${id}/return`, {
        method: 'PATCH',
        body: JSON.stringify({ conditionNote }),
      })
      const index = loans.value.findIndex((l) => l.id === id)
      if (index !== -1) loans.value[index] = updated
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An unknown error occurred'
    }
  }

  return { loans, error, addLoan, returnLoan }
}