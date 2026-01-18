export type UserRole = 'treasurer' | 'admin' | 'member'
export type OrderStatus = 'requested' | 'approved' | 'ordered' | 'delivered'
export type ExpenseStatus = 'pending' | 'approved' | 'rejected'
export type ExpenseCategory = 'food' | 'printing' | 'travel' | 'events' | 'misc'
export type PaymentMode = 'cash' | 'upi' | 'bank'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  name: string
  date: string
  budget: number
  description: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  item_name: string
  quantity: number
  vendor_name: string
  cost_per_unit: number
  total_cost: number
  expected_delivery_date: string | null
  status: OrderStatus
  event_id: string | null
  // Payment tracking fields
  paid_by_name?: string | null
  paid_by_email?: string | null
  registration_number?: string | null
  transaction_id?: string | null
  payment_proof_url?: string | null
  domain?: string | null
  year_of_study?: string | null
  payment_status?: 'PAID' | 'PENDING' | 'VERIFIED' | null
  is_core_team?: boolean | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Expense {
  id: string
  category: ExpenseCategory
  amount: number
  date: string
  payment_mode: PaymentMode
  description: string | null
  paid_by?: string | null
  bill_url: string | null
  status: ExpenseStatus
  event_id: string | null
  submitted_by: string | null
  approved_by: string | null
  approved_at: string | null
  created_at: string
  updated_at: string
}

export interface AuditLog {
  id: string
  table_name: string
  record_id: string
  action: string
  old_data: any
  new_data: any
  user_id: string | null
  created_at: string
}

