// ── User & Auth ───────────────────────────────────────────────────────────────
export type UserRole = 'super_admin' | 'admin' | 'sub_admin' | 'driver' | 'client';

export interface User {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  admin_id: number | null;
  is_active: boolean;
  business_name?: string;
  business_logo?: string;
  business_phone?: string;
  business_address?: string;
  gst_number?: string;
  locale?: 'hi' | 'en';
}

export interface AuthState {
  token: string | null;
  user: User | null;
}

// ── Client ────────────────────────────────────────────────────────────────────
export interface Client {
  id: number;
  user_id: number;
  admin_id: number;
  name: string;
  mobile: string;
  address?: string;
  village?: string;
  is_active: boolean;
  total_work?: number;
  total_paid?: number;
  balance_due?: number;
}

// ── Service ───────────────────────────────────────────────────────────────────
export interface Service {
  id: number;
  admin_id: number;
  name: string;
  unit: string;
  rate_per_unit: number;
  description?: string;
  is_active: boolean;
}

// ── Driver ────────────────────────────────────────────────────────────────────
export interface Driver {
  id: number;
  admin_id: number;
  user_id?: number;
  name: string;
  mobile?: string;
  salary: number;
  commission_percent: number;
  is_active: boolean;
}

// ── Tractor/Vehicle ───────────────────────────────────────────────────────────
export interface Vehicle {
  id: number;
  admin_id: number;
  name: string;
  vehicle_type: string;
  number_plate?: string;
  model?: string;
  is_active: boolean;
}

// ── Work Entry ────────────────────────────────────────────────────────────────
export interface WorkEntry {
  id: number;
  admin_id: number;
  client_id: number;
  service_id: number;
  tractor_id?: number;
  driver_id?: number;
  work_date: string;
  quantity: number;
  rate: number;
  total_amount: number;
  notes?: string;
  location?: string;
  village?: string;
  client?: Client;
  service?: Service;
  driver?: Driver;
  tractor?: Vehicle;
  photos?: WorkPhoto[];
}

// ── Work Photo ────────────────────────────────────────────────────────────────
export interface WorkPhoto {
  id: number;
  work_entry_id: number;
  photo_path: string;
  caption?: string;
}

// ── Payment ───────────────────────────────────────────────────────────────────
export interface Payment {
  id: number;
  admin_id: number;
  client_id: number;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'online' | 'cheque';
  reference_no?: string;
  notes?: string;
  client?: Client;
}

// ── Invoice ───────────────────────────────────────────────────────────────────
export interface Invoice {
  id: number;
  admin_id: number;
  invoice_number: string;
  client_id: number;
  invoice_date: string;
  from_date: string;
  to_date: string;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  status: 'draft' | 'sent' | 'paid' | 'partial';
  notes?: string;
  client?: Client;
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export interface DashboardData {
  total_clients: number;
  total_work: number;
  total_paid: number;
  total_due: number;
  today_work: number;
  month_work: number;
  sub_admins_count?: number;
  drivers_count?: number;
  chart_data: ChartMonth[];
  recent_entries: WorkEntry[];
  clients_with_due: ClientDue[];
}

export interface ChartMonth {
  month: string;
  work: number;
  paid: number;
}

export interface ClientDue {
  id: number;
  name: string;
  village?: string;
  total_work: number;
  total_paid: number;
  balance_due: number;
}

// ── Driver Dashboard ──────────────────────────────────────────────────────────
export interface DriverDashboard {
  total_jobs: number;
  month_jobs: number;
  total_earning: number;
  recent_work: WorkEntry[];
}

// ── Client Dashboard ──────────────────────────────────────────────────────────
export interface ClientDashboard {
  total_work: number;
  total_paid: number;
  balance: number;
  recent_entries: WorkEntry[];
  recent_payments: Payment[];
}

// ── Ledger ────────────────────────────────────────────────────────────────────
export interface LedgerItem {
  date: string;
  type: 'work' | 'payment';
  data: WorkEntry | Payment;
  balance: number;
}

// ── Pagination ────────────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// ── API Response ──────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// ── Navigation ────────────────────────────────────────────────────────────────
export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
};

export type AdminStackParamList = {
  AdminTabs: undefined;
  ClientDetail: { clientId: number };
  AddClient: { client?: Client };
  AddWorkEntry: { workEntry?: WorkEntry; clientId?: number };
  AddPayment: { payment?: Payment; clientId?: number };
  AddService: { service?: Service };
  AddDriver: { driver?: Driver };
  AddVehicle: { vehicle?: Vehicle };
  InvoiceDetail: { invoiceId: number };
  SubAdmins: undefined;
  AddSubAdmin: undefined;
  Analytics: undefined;
  Settings: undefined;
  Profile: undefined;
};

export type ClientStackParamList = {
  ClientTabs: undefined;
  ClientInvoiceDetail: { invoiceId: number };
  ClientWorkHistory: undefined;
  Profile: undefined;
  Messages: undefined;
};

export type DriverStackParamList = {
  DriverTabs: undefined;
  UploadPhoto: { workEntryId: number };
};
