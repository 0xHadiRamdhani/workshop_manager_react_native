// User Types
export type UserRole = 'admin' | 'mechanic';

export interface User {
    id: string;
    username: string;
    email: string;
    password: string; // Hashed
    role: UserRole;
    fullName: string;
    phone: string;
    createdAt: Date;
    updatedAt: Date;
    isActive: boolean;
}

// Customer Types
export interface Customer {
    id: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Motorcycle {
    id: string;
    customerId: string;
    licensePlate: string; // Nomor plat (ID utama)
    brand: string;        // Merek: Honda, Yamaha, etc.
    model: string;        // Model: Beat, Vario, etc.
    year: number;         // Tahun pembuatan
    color?: string;
    engineNumber?: string;
    chassisNumber?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Inventory Types
export interface Part {
    id: string;
    sku: string;          // Kode SKU unik
    name: string;
    description?: string;
    category: string;     // Kategori: Oli, Ban, Aki, etc.
    currentStock: number;
    minStock: number;     // Stok minimum untuk peringatan
    purchasePrice: number;
    sellingPrice: number;
    unit: string;         // Unit: pcs, liter, set, etc.
    supplier?: string;
    location?: string;      // Lokasi di gudang
    createdAt: Date;
    updatedAt: Date;
}

export interface StockTransaction {
    id: string;
    partId: string;
    type: 'in' | 'out';           // Masuk atau keluar
    quantity: number;
    referenceId?: string;        // ID referensi (SO ID jika keluar)
    notes?: string;
    transactionDate: Date;
    createdBy: string;           // User ID
}

// Service Order Types
export type ServiceStatus =
    | 'new'           // Baru
    | 'in_progress'   // Diproses
    | 'waiting_parts' // Menunggu Suku Cadang
    | 'completed'     // Selesai
    | 'picked_up'     // Diambil
    | 'cancelled';    // Dibatalkan

export type ServiceType =
    | 'general_service'
    | 'oil_change'
    | 'tune_up'
    | 'repair'
    | 'other';

export interface ServiceOrder {
    id: string;
    soNumber: string;              // Nomor SO unik (auto-generated)
    customerId: string;
    motorcycleId: string;
    mechanicId?: string;           // ID mekanik yang ditugaskan
    serviceType: ServiceType;
    complaint: string;             // Keluhan pelanggan
    status: ServiceStatus;
    priority: 'low' | 'medium' | 'high';
    estimatedCompletion?: Date;
    actualCompletion?: Date;
    notes?: string;
    internalNotes?: string;        // Catatan internal untuk mekanik
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;             // User ID pembuat
}

export interface ServiceItem {
    id: string;
    serviceOrderId: string;
    type: 'service' | 'part';      // Jasa atau suku cadang
    itemId?: string;               // ID part jika type='part'
    name: string;                  // Nama jasa atau part
    description?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    isApplied: boolean;           // Sudah diterapkan/digunakan
}

// Payment Types
export type PaymentMethod =
    | 'cash'
    | 'transfer'
    | 'credit_card'
    | 'e_wallet';

export type PaymentStatus =
    | 'pending'
    | 'partial'
    | 'paid'
    | 'overpaid';

export interface Payment {
    id: string;
    serviceOrderId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    status: PaymentStatus;
    paymentDate: Date;
    referenceNumber?: string;       // No. referensi transfer
    notes?: string;
    createdAt: Date;
    createdBy: string;            // User ID
}

export interface Invoice {
    id: string;
    serviceOrderId: string;
    invoiceNumber: string;        // Nomor faktur
    subtotal: number;
    taxAmount: number;           // PPN
    discountAmount: number;
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
    dueDate: Date;
    createdAt: Date;
    updatedAt: Date;
}

// Service History Types
export interface ServiceHistory {
    id: string;
    motorcycleId: string;
    serviceOrderId: string;
    serviceDate: Date;
    mileage?: number;            // Kilometer
    servicesPerformed: string[]; // Daftar jasa yang dilakukan
    partsUsed: string[];         // Daftar part yang digunakan
    totalCost: number;
    mechanicName: string;
    notes?: string;
}

// Dashboard Statistics
export interface DashboardStats {
    totalServiceOrders: number;
    pendingServiceOrders: number;
    completedToday: number;
    lowStockItems: number;
    totalRevenue: number;
    monthlyRevenue: number;
    activeMechanics: number;
    totalCustomers: number;
}

export interface RecentActivity {
    id: string;
    type: 'service_order' | 'payment' | 'stock_alert';
    title: string;
    description: string;
    timestamp: Date;
    isRead: boolean;
}

// Search and Filter Types
export interface SearchFilters {
    query?: string;
    status?: ServiceStatus[];
    dateFrom?: Date;
    dateTo?: Date;
    mechanicId?: string;
    customerId?: string;
    serviceType?: ServiceType[];
    sortBy?: 'date' | 'status' | 'customer' | 'amount';
    sortOrder?: 'asc' | 'desc';
}

export interface StockFilters {
    category?: string[];
    lowStockOnly?: boolean;
    searchQuery?: string;
    sortBy?: 'name' | 'sku' | 'stock' | 'price';
    sortOrder?: 'asc' | 'desc';
}

// Storage Keys
export const STORAGE_KEYS = {
    USERS: '@workshop_users',
    CURRENT_USER: '@workshop_current_user',
    CUSTOMERS: '@workshop_customers',
    MOTORCYCLES: '@workshop_motorcycles',
    PARTS: '@workshop_parts',
    STOCK_TRANSACTIONS: '@workshop_stock_transactions',
    SERVICE_ORDERS: '@workshop_service_orders',
    SERVICE_ITEMS: '@workshop_service_items',
    PAYMENTS: '@workshop_payments',
    INVOICES: '@workshop_invoices',
    SETTINGS: '@workshop_settings',
    DASHBOARD_STATS: '@workshop_dashboard_stats',
    ACTIVITIES: '@workshop_activities',
} as const;

// Utility Types
export type StorageKey = keyof typeof STORAGE_KEYS;