# Rencana Implementasi Database & State Management

## Database Strategy dengan AsyncStorage

### 1. Data Structure Design
Karena AsyncStorage hanya menyimpan key-value pairs, kita perlu strategi penyimpanan:

```typescript
// Storage Keys Structure
const STORAGE_KEYS = {
  USERS: '@workshop_users',
  CURRENT_USER: '@workshop_current_user',
  CUSTOMERS: '@workshop_customers',
  MOTORCYCLES: '@workshop_motorcycles',
  PARTS: '@workshop_parts',
  SERVICE_ORDERS: '@workshop_service_orders',
  SERVICE_ITEMS: '@workshop_service_items',
  PAYMENTS: '@workshop_payments',
  INVOICES: '@workshop_invoices',
  SETTINGS: '@workshop_settings',
  DASHBOARD_STATS: '@workshop_dashboard_stats',
  ACTIVITIES: '@workshop_activities',
};
```

### 2. Data Access Layer
```typescript
// services/storage.ts
class StorageService {
  // Generic CRUD operations
  async saveData(key: string, data: any): Promise<void>
  async getData(key: string): Promise<any>
  async updateData(key: string, data: any): Promise<void>
  async deleteData(key: string): Promise<void>
  async appendData(key: string, newItem: any): Promise<void>
}
```

### 3. Business Logic Layer
```typescript
// services/database.ts
class DatabaseService {
  // User Management
  async createUser(user: User): Promise<User>
  async authenticateUser(username: string, password: string): Promise<User | null>
  async getCurrentUser(): Promise<User | null>
  async logoutUser(): Promise<void>

  // Customer Management
  async createCustomer(customer: Customer): Promise<Customer>
  async getCustomers(filters?: SearchFilters): Promise<Customer[]>
  async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer>
  async deleteCustomer(id: string): Promise<void>

  // Motorcycle Management
  async createMotorcycle(motorcycle: Motorcycle): Promise<Motorcycle>
  async getMotorcyclesByCustomer(customerId: string): Promise<Motorcycle[]>
  async getMotorcycleByLicensePlate(licensePlate: string): Promise<Motorcycle | null>
  async updateMotorcycle(id: string, updates: Partial<Motorcycle>): Promise<Motorcycle>

  // Inventory Management
  async createPart(part: Part): Promise<Part>
  async getParts(filters?: StockFilters): Promise<Part[]>
  async updatePartStock(partId: string, quantity: number, type: 'in' | 'out'): Promise<Part>
  async getLowStockParts(): Promise<Part[]>
  async createStockTransaction(transaction: StockTransaction): Promise<void>

  // Service Order Management
  async createServiceOrder(so: ServiceOrder): Promise<ServiceOrder>
  async getServiceOrders(filters?: SearchFilters): Promise<ServiceOrder[]>
  async updateServiceOrderStatus(id: string, status: ServiceStatus): Promise<ServiceOrder>
  async assignMechanic(id: string, mechanicId: string): Promise<ServiceOrder>
  async getServiceOrdersByMechanic(mechanicId: string): Promise<ServiceOrder[]>

  // Service Items Management
  async addServiceItem(item: ServiceItem): Promise<ServiceItem>
  async getServiceItemsByOrder(orderId: string): Promise<ServiceItem[]>
  async updateServiceItem(id: string, updates: Partial<ServiceItem>): Promise<ServiceItem>
  async removeServiceItem(id: string): Promise<void>

  // Payment Management
  async createPayment(payment: Payment): Promise<Payment>
  async getPaymentsByOrder(orderId: string): Promise<Payment[]>
  async updatePaymentStatus(id: string, status: PaymentStatus): Promise<Payment>
  async calculateTotal(orderId: string): Promise<number>

  // Invoice Management
  async generateInvoice(orderId: string): Promise<Invoice>
  async getInvoice(id: string): Promise<Invoice>
  async updateInvoiceStatus(id: string, status: string): Promise<Invoice>

  // Dashboard & Reports
  async getDashboardStats(): Promise<DashboardStats>
  async getRecentActivities(limit?: number): Promise<RecentActivity[]>
  async generateMonthlyReport(month: number, year: number): Promise<any>
}
```

## State Management Strategy dengan React Context

### 1. Auth Context
```typescript
// contexts/AuthContext.tsx
interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

// Usage:
// - Menyimpan user yang sedang login
// - Control access berdasarkan role (admin/mechanic)
// - Auto-login jika sudah ada session
```

### 2. Service Order Context
```typescript
// contexts/ServiceOrderContext.tsx
interface ServiceOrderContextType {
  serviceOrders: ServiceOrder[];
  currentOrder: ServiceOrder | null;
  createOrder: (order: ServiceOrder) => Promise<void>;
  updateOrder: (id: string, updates: Partial<ServiceOrder>) => Promise<void>;
  setCurrentOrder: (order: ServiceOrder | null) => void;
  refreshOrders: () => Promise<void>;
}
```

### 3. Inventory Context
```typescript
// contexts/InventoryContext.tsx
interface InventoryContextType {
  parts: Part[];
  lowStockParts: Part[];
  loading: boolean;
  addPart: (part: Part) => Promise<void>;
  updateStock: (partId: string, quantity: number) => Promise<void>;
  searchParts: (query: string) => Part[];
}
```

### 4. Customer Context
```typescript
// contexts/CustomerContext.tsx
interface CustomerContextType {
  customers: Customer[];
  motorcycles: Motorcycle[];
  loading: boolean;
  addCustomer: (customer: Customer) => Promise<void>;
  addMotorcycle: (motorcycle: Motorcycle) => Promise<void>;
  getCustomerHistory: (customerId: string) => ServiceOrder[];
}
```

### 5. Dashboard Context
```typescript
// contexts/DashboardContext.tsx
interface DashboardContextType {
  stats: DashboardStats;
  activities: RecentActivity[];
  loading: boolean;
  refreshStats: () => Promise<void>;
  markActivityAsRead: (id: string) => Promise<void>;
}
```

## Data Relationships

```
Users (admin/mechanic)
  └── ServiceOrders (createdBy, assignedMechanic)
  
Customers
  └── Motorcycles (customerId)
      └── ServiceOrders (customerId, motorcycleId)
          ├── ServiceItems (serviceOrderId)
          │   └── Parts (itemId when type='part')
          ├── Payments (serviceOrderId)
          └── Invoices (serviceOrderId)
```

## Data Validation & Security

### 1. Input Validation
- Semua input harus divalidasi sebelum disimpan
- Gunakan regex untuk nomor plat, telepon, email
- Validasi stok sebelum mengurangi

### 2. Data Integrity
- Pastikan referensi antar data tetap konsisten
- Gunakan transaction log untuk stock updates
- Implement soft delete untuk data penting

### 3. Backup Strategy
- Export data ke JSON format
- Scheduled backup reminder
- Cloud sync preparation (placeholder)

## Performance Optimization

### 1. Pagination
- Implement pagination untuk list yang besar
- Lazy loading untuk data histori

### 2. Caching
- Cache frequently accessed data
- Implement cache invalidation strategy

### 3. Search Optimization
- Indexing untuk pencarian cepat
- Debounce untuk search input

## Error Handling

### 1. Storage Errors
- Handle AsyncStorage quota exceeded
- Handle corrupted data scenarios
- Implement data recovery mechanisms

### 2. Business Logic Errors
- Validate business rules
- Provide meaningful error messages
- Implement retry mechanisms

## Testing Strategy

### 1. Unit Tests
- Test storage service methods
- Test business logic functions
- Test data validation

### 2. Integration Tests
- Test complete workflows
- Test data consistency
- Test error scenarios
```

## Next Steps

1. Implement storage service layer
2. Create React Context providers
3. Build data access hooks
4. Implement business logic services
5. Add data validation and error handling
6. Create backup/restore functionality