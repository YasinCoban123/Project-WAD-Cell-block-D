export interface Tool {
  id: number
  name: string
  description: string
  condition: string
  image?: string
  inUse?: boolean
}