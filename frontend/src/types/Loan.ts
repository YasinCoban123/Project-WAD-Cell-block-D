import type { Tool } from "./Tool"

export interface Loan {
  id: number
  tool: Tool
  member: string
  StartDate: string
  EndDate: string
  ConditionNote: string
  Returned: boolean
}