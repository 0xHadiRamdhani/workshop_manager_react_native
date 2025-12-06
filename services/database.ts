import {
    Customer,
    DashboardStats,
    Motorcycle,
    Part,
    Payment,
    PaymentStatus,
    RecentActivity,
    SearchFilters,
    ServiceItem,
    ServiceOrder,
    ServiceStatus,
    StockFilters,
    StockTransaction,
    User,
    UserRole
} from '@/types/models';
import {
    formatCurrency,
    generateId,
    generateSONumber
} from '@/utils/helpers';
import { StorageService } from './storage';

export class DatabaseService {
    // ==================== USER MANAGEMENT ====================

    /**
     * Create new user
     */
    static async createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
        try {
            const newUser: User = {
                ...user,
                id: generateId(),
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            await StorageService.appendData('USERS', newUser);
            return newUser;
        } catch (error) {
            console.error('Error creating user:', error);
            throw new Error('Failed to create user');
        }
    }

    /**
     * Authenticate user
     */
    static async authenticateUser(username: string, password: string): Promise<User | null> {
        try {
            const users = await StorageService.getData<User[]>('USERS') || [];
            const user = users.find(u =>
                u.username === username &&
                u.password === password &&
                u.isActive
            );
            return user || null;
        } catch (error) {
            console.error('Error authenticating user:', error);
            throw new Error('Failed to authenticate user');
        }
    }

    /**
     * Get current user
     */
    static async getCurrentUser(): Promise<User | null> {
        try {
            return await StorageService.getData<User>('CURRENT_USER');
        } catch (error) {
            console.error('Error getting current user:', error);
            throw new Error('Failed to get current user');
        }
    }

    /**
     * Set current user
     */
    static async setCurrentUser(user: User | null): Promise<void> {
        try {
            if (user) {
                await StorageService.saveData('CURRENT_USER', user);
            } else {
                await StorageService.deleteData('CURRENT_USER');
            }
        } catch (error) {
            console.error('Error setting current user:', error);
            throw new Error('Failed to set current user');
        }
    }

    /**
     * Get all users
     */
    static async getAllUsers(): Promise<User[]> {
        try {
            return await StorageService.getData<User[]>('USERS') || [];
        } catch (error) {
            console.error('Error getting all users:', error);
            throw new Error('Failed to get users');
        }
    }

    /**
     * Get users by role
     */
    static async getUsersByRole(role: UserRole): Promise<User[]> {
        try {
            const users = await this.getAllUsers();
            return users.filter(user => user.role === role);
        } catch (error) {
            console.error('Error getting users by role:', error);
            throw new Error('Failed to get users by role');
        }
    }

    /**
     * Update user
     */
    static async updateUser(id: string, updates: Partial<User>): Promise<User> {
        try {
            await StorageService.updateItemInArray('USERS', id, {
                ...updates,
                updatedAt: new Date(),
            });

            const updatedUser = await StorageService.findItemInArray<User>('USERS', id);
            if (!updatedUser) {
                throw new Error('User not found');
            }

            // Update current user if it's the same user
            const currentUser = await this.getCurrentUser();
            if (currentUser && currentUser.id === id) {
                await this.setCurrentUser(updatedUser);
            }

            return updatedUser;
        } catch (error) {
            console.error('Error updating user:', error);
            throw new Error('Failed to update user');
        }
    }

    // ==================== CUSTOMER MANAGEMENT ====================

    /**
     * Create new customer
     */
    static async createCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
        try {
            const newCustomer: Customer = {
                ...customer,
                id: generateId(),
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            await StorageService.appendData('CUSTOMERS', newCustomer);
            return newCustomer;
        } catch (error) {
            console.error('Error creating customer:', error);
            throw new Error('Failed to create customer');
        }
    }

    /**
     * Get all customers
     */
    static async getCustomers(filters?: SearchFilters): Promise<Customer[]> {
        try {
            let customers = await StorageService.getData<Customer[]>('CUSTOMERS') || [];

            if (filters?.query) {
                const query = filters.query.toLowerCase();
                customers = customers.filter(customer =>
                    customer.name.toLowerCase().includes(query) ||
                    customer.phone.includes(query) ||
                    customer.email?.toLowerCase().includes(query)
                );
            }

            if (filters?.sortBy) {
                customers = this.sortData(customers, filters.sortBy, filters.sortOrder || 'asc');
            }

            return customers;
        } catch (error) {
            console.error('Error getting customers:', error);
            throw new Error('Failed to get customers');
        }
    }

    /**
     * Get customer by ID
     */
    static async getCustomerById(id: string): Promise<Customer | null> {
        try {
            return await StorageService.findItemInArray<Customer>('CUSTOMERS', id);
        } catch (error) {
            console.error('Error getting customer by ID:', error);
            throw new Error('Failed to get customer');
        }
    }

    /**
     * Update customer
     */
    static async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer> {
        try {
            await StorageService.updateItemInArray('CUSTOMERS', id, {
                ...updates,
                updatedAt: new Date(),
            });

            const updatedCustomer = await StorageService.findItemInArray<Customer>('CUSTOMERS', id);
            if (!updatedCustomer) {
                throw new Error('Customer not found');
            }

            return updatedCustomer;
        } catch (error) {
            console.error('Error updating customer:', error);
            throw new Error('Failed to update customer');
        }
    }

    /**
     * Delete customer
     */
    static async deleteCustomer(id: string): Promise<void> {
        try {
            // Check if customer has motorcycles
            const motorcycles = await this.getMotorcyclesByCustomer(id);
            if (motorcycles.length > 0) {
                throw new Error('Cannot delete customer with existing motorcycles');
            }

            await StorageService.removeItemFromArray('CUSTOMERS', id);
        } catch (error) {
            console.error('Error deleting customer:', error);
            throw new Error('Failed to delete customer');
        }
    }

    // ==================== MOTORCYCLE MANAGEMENT ====================

    /**
     * Create new motorcycle
     */
    static async createMotorcycle(motorcycle: Omit<Motorcycle, 'id' | 'createdAt' | 'updatedAt'>): Promise<Motorcycle> {
        try {
            const newMotorcycle: Motorcycle = {
                ...motorcycle,
                id: generateId(),
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            await StorageService.appendData('MOTORCYCLES', newMotorcycle);
            return newMotorcycle;
        } catch (error) {
            console.error('Error creating motorcycle:', error);
            throw new Error('Failed to create motorcycle');
        }
    }

    /**
     * Get motorcycles by customer
     */
    static async getMotorcyclesByCustomer(customerId: string): Promise<Motorcycle[]> {
        try {
            const motorcycles = await StorageService.getData<Motorcycle[]>('MOTORCYCLES') || [];
            return motorcycles.filter(m => m.customerId === customerId);
        } catch (error) {
            console.error('Error getting motorcycles by customer:', error);
            throw new Error('Failed to get motorcycles');
        }
    }

    /**
     * Get motorcycle by license plate
     */
    static async getMotorcycleByLicensePlate(licensePlate: string): Promise<Motorcycle | null> {
        try {
            const motorcycles = await StorageService.getData<Motorcycle[]>('MOTORCYCLES') || [];
            return motorcycles.find(m => m.licensePlate === licensePlate) || null;
        } catch (error) {
            console.error('Error getting motorcycle by license plate:', error);
            throw new Error('Failed to get motorcycle');
        }
    }

    /**
     * Update motorcycle
     */
    static async updateMotorcycle(id: string, updates: Partial<Motorcycle>): Promise<Motorcycle> {
        try {
            await StorageService.updateItemInArray('MOTORCYCLES', id, {
                ...updates,
                updatedAt: new Date(),
            });

            const updatedMotorcycle = await StorageService.findItemInArray<Motorcycle>('MOTORCYCLES', id);
            if (!updatedMotorcycle) {
                throw new Error('Motorcycle not found');
            }

            return updatedMotorcycle;
        } catch (error) {
            console.error('Error updating motorcycle:', error);
            throw new Error('Failed to update motorcycle');
        }
    }

    // ==================== INVENTORY MANAGEMENT ====================

    /**
     * Create new part
     */
    static async createPart(part: Omit<Part, 'id' | 'createdAt' | 'updatedAt'>): Promise<Part> {
        try {
            const newPart: Part = {
                ...part,
                id: generateId(),
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            await StorageService.appendData('PARTS', newPart);
            return newPart;
        } catch (error) {
            console.error('Error creating part:', error);
            throw new Error('Failed to create part');
        }
    }

    /**
     * Get all parts
     */
    static async getParts(filters?: StockFilters): Promise<Part[]> {
        try {
            let parts = await StorageService.getData<Part[]>('PARTS') || [];

            if (filters?.category && filters.category.length > 0) {
                parts = parts.filter(part => filters.category!.includes(part.category));
            }

            if (filters?.lowStockOnly) {
                parts = parts.filter(part => part.currentStock <= part.minStock);
            }

            if (filters?.searchQuery) {
                const query = filters.searchQuery.toLowerCase();
                parts = parts.filter(part =>
                    part.name.toLowerCase().includes(query) ||
                    part.sku.toLowerCase().includes(query) ||
                    part.category.toLowerCase().includes(query)
                );
            }

            if (filters?.sortBy) {
                parts = this.sortData(parts, filters.sortBy, filters.sortOrder || 'asc');
            }

            return parts;
        } catch (error) {
            console.error('Error getting parts:', error);
            throw new Error('Failed to get parts');
        }
    }

    /**
     * Get low stock parts
     */
    static async getLowStockParts(): Promise<Part[]> {
        try {
            const parts = await this.getParts();
            return parts.filter(part => part.currentStock <= part.minStock);
        } catch (error) {
            console.error('Error getting low stock parts:', error);
            throw new Error('Failed to get low stock parts');
        }
    }

    /**
     * Update part stock
     */
    static async updatePartStock(
        partId: string,
        quantity: number,
        type: 'in' | 'out',
        referenceId?: string,
        notes?: string,
        userId?: string
    ): Promise<Part> {
        try {
            const part = await StorageService.findItemInArray<Part>('PARTS', partId);
            if (!part) {
                throw new Error('Part not found');
            }

            const newStock = type === 'in'
                ? part.currentStock + quantity
                : part.currentStock - quantity;

            if (newStock < 0) {
                throw new Error('Insufficient stock');
            }

            // Update part stock
            await StorageService.updateItemInArray('PARTS', partId, {
                currentStock: newStock,
                updatedAt: new Date(),
            } as Part);

            // Create stock transaction
            const transaction: StockTransaction = {
                id: generateId(),
                partId,
                type,
                quantity,
                referenceId,
                notes,
                transactionDate: new Date(),
                createdBy: userId || 'system',
            };

            await StorageService.appendData('STOCK_TRANSACTIONS', transaction);

            // Check for low stock alert
            if (newStock <= part.minStock) {
                await this.createActivity({
                    id: generateId(),
                    type: 'stock_alert',
                    title: 'Stok Rendah',
                    description: `Stok ${part.name} (${part.sku}) tinggal ${newStock} ${part.unit}`,
                    timestamp: new Date(),
                    isRead: false,
                });
            }

            const updatedPart = await StorageService.findItemInArray<Part>('PARTS', partId);
            if (!updatedPart) {
                throw new Error('Part not found after update');
            }

            return updatedPart;
        } catch (error) {
            console.error('Error updating part stock:', error);
            throw new Error('Failed to update part stock');
        }
    }

    /**
     * Update part
     */
    static async updatePart(id: string, updates: Partial<Part>): Promise<Part> {
        try {
            await StorageService.updateItemInArray('PARTS', id, {
                ...updates,
                updatedAt: new Date(),
            });

            const updatedPart = await StorageService.findItemInArray<Part>('PARTS', id);
            if (!updatedPart) {
                throw new Error('Part not found');
            }

            return updatedPart;
        } catch (error) {
            console.error('Error updating part:', error);
            throw new Error('Failed to update part');
        }
    }

    // ==================== SERVICE ORDER MANAGEMENT ====================

    /**
     * Create new service order
     */
    static async createServiceOrder(
        order: Omit<ServiceOrder, 'id' | 'soNumber' | 'createdAt' | 'updatedAt'>
    ): Promise<ServiceOrder> {
        try {
            // Get last SO number
            const existingOrders = await this.getServiceOrders();
            const lastNumber = existingOrders.length > 0
                ? Math.max(...existingOrders.map(o => parseInt(o.soNumber.slice(-4))))
                : 0;

            const newOrder: ServiceOrder = {
                ...order,
                id: generateId(),
                soNumber: generateSONumber(lastNumber),
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            await StorageService.appendData('SERVICE_ORDERS', newOrder);

            // Create activity
            await this.createActivity({
                id: generateId(),
                type: 'service_order',
                title: 'Pesanan Servis Baru',
                description: `SO ${newOrder.soNumber} untuk ${order.customerId}`,
                timestamp: new Date(),
                isRead: false,
            });

            return newOrder;
        } catch (error) {
            console.error('Error creating service order:', error);
            throw new Error('Failed to create service order');
        }
    }

    /**
     * Get service orders
     */
    static async getServiceOrders(filters?: SearchFilters): Promise<ServiceOrder[]> {
        try {
            let orders = await StorageService.getData<ServiceOrder[]>('SERVICE_ORDERS') || [];

            if (filters?.status && filters.status.length > 0) {
                orders = orders.filter(order => filters.status!.includes(order.status));
            }

            if (filters?.customerId) {
                orders = orders.filter(order => order.customerId === filters.customerId);
            }

            if (filters?.mechanicId) {
                orders = orders.filter(order => order.mechanicId === filters.mechanicId);
            }

            if (filters?.serviceType && filters.serviceType.length > 0) {
                orders = orders.filter(order => filters.serviceType!.includes(order.serviceType));
            }

            if (filters?.dateFrom) {
                orders = orders.filter(order =>
                    new Date(order.createdAt) >= new Date(filters.dateFrom!)
                );
            }

            if (filters?.dateTo) {
                orders = orders.filter(order =>
                    new Date(order.createdAt) <= new Date(filters.dateTo!)
                );
            }

            if (filters?.query) {
                const query = filters.query.toLowerCase();
                orders = orders.filter(order =>
                    order.soNumber.toLowerCase().includes(query) ||
                    order.complaint.toLowerCase().includes(query)
                );
            }

            if (filters?.sortBy) {
                orders = this.sortData(orders, filters.sortBy, filters.sortOrder || 'desc');
            } else {
                // Default sort by createdAt desc
                orders = this.sortData(orders, 'createdAt', 'desc');
            }

            return orders;
        } catch (error) {
            console.error('Error getting service orders:', error);
            throw new Error('Failed to get service orders');
        }
    }

    /**
     * Get service orders by mechanic
     */
    static async getServiceOrdersByMechanic(mechanicId: string): Promise<ServiceOrder[]> {
        try {
            return await this.getServiceOrders({ mechanicId });
        } catch (error) {
            console.error('Error getting service orders by mechanic:', error);
            throw new Error('Failed to get service orders by mechanic');
        }
    }

    /**
     * Update service order status
     */
    static async updateServiceOrderStatus(
        id: string,
        status: ServiceStatus
    ): Promise<ServiceOrder> {
        try {
            await StorageService.updateItemInArray('SERVICE_ORDERS', id, {
                status,
                updatedAt: new Date(),
                ...(status === 'completed' ? { actualCompletion: new Date() } : {}),
            } as ServiceOrder);

            const updatedOrder = await StorageService.findItemInArray<ServiceOrder>('SERVICE_ORDERS', id);
            if (!updatedOrder) {
                throw new Error('Service order not found');
            }

            // Create activity
            await this.createActivity({
                id: generateId(),
                type: 'service_order',
                title: 'Status Pesanan Diperbarui',
                description: `SO ${updatedOrder.soNumber} status: ${status}`,
                timestamp: new Date(),
                isRead: false,
            });

            return updatedOrder;
        } catch (error) {
            console.error('Error updating service order status:', error);
            throw new Error('Failed to update service order status');
        }
    }

    /**
     * Assign mechanic to service order
     */
    static async assignMechanic(
        id: string,
        mechanicId: string
    ): Promise<ServiceOrder> {
        try {
            await StorageService.updateItemInArray('SERVICE_ORDERS', id, {
                mechanicId,
                status: 'in_progress',
                updatedAt: new Date(),
            } as ServiceOrder);

            const updatedOrder = await StorageService.findItemInArray<ServiceOrder>('SERVICE_ORDERS', id);
            if (!updatedOrder) {
                throw new Error('Service order not found');
            }

            return updatedOrder;
        } catch (error) {
            console.error('Error assigning mechanic:', error);
            throw new Error('Failed to assign mechanic');
        }
    }

    // ==================== SERVICE ITEMS ====================

    /**
     * Add service item
     */
    static async addServiceItem(item: Omit<ServiceItem, 'id'>): Promise<ServiceItem> {
        try {
            const newItem: ServiceItem = {
                ...item,
                id: generateId(),
            };

            await StorageService.appendData('SERVICE_ITEMS', newItem);
            return newItem;
        } catch (error) {
            console.error('Error adding service item:', error);
            throw new Error('Failed to add service item');
        }
    }

    /**
     * Get service items by order
     */
    static async getServiceItemsByOrder(orderId: string): Promise<ServiceItem[]> {
        try {
            const items = await StorageService.getData<ServiceItem[]>('SERVICE_ITEMS') || [];
            return items.filter(item => item.serviceOrderId === orderId);
        } catch (error) {
            console.error('Error getting service items by order:', error);
            throw new Error('Failed to get service items');
        }
    }

    /**
     * Calculate total for service order
     */
    static async calculateTotal(orderId: string): Promise<number> {
        try {
            const items = await this.getServiceItemsByOrder(orderId);
            return items.reduce((total, item) => total + item.totalPrice, 0);
        } catch (error) {
            console.error('Error calculating total:', error);
            throw new Error('Failed to calculate total');
        }
    }

    // ==================== PAYMENT MANAGEMENT ====================

    /**
     * Create payment
     */
    static async createPayment(
        payment: Omit<Payment, 'id' | 'createdAt'>
    ): Promise<Payment> {
        try {
            const newPayment: Payment = {
                ...payment,
                id: generateId(),
                createdAt: new Date(),
            };

            await StorageService.appendData('PAYMENTS', newPayment);

            // Update payment status
            await this.updatePaymentStatus(payment.serviceOrderId);

            // Create activity
            await this.createActivity({
                id: generateId(),
                type: 'payment',
                title: 'Pembayaran Baru',
                description: `Pembayaran ${formatCurrency(payment.amount)} untuk SO ${payment.serviceOrderId}`,
                timestamp: new Date(),
                isRead: false,
            });

            return newPayment;
        } catch (error) {
            console.error('Error creating payment:', error);
            throw new Error('Failed to create payment');
        }
    }

    /**
     * Get payments by order
     */
    static async getPaymentsByOrder(orderId: string): Promise<Payment[]> {
        try {
            const payments = await StorageService.getData<Payment[]>('PAYMENTS') || [];
            return payments.filter(p => p.serviceOrderId === orderId);
        } catch (error) {
            console.error('Error getting payments by order:', error);
            throw new Error('Failed to get payments');
        }
    }

    /**
     * Update payment status
     */
    static async updatePaymentStatus(serviceOrderId: string): Promise<void> {
        try {
            const payments = await this.getPaymentsByOrder(serviceOrderId);
            const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
            const orderTotal = await this.calculateTotal(serviceOrderId);

            let status: PaymentStatus = 'pending';
            if (totalPaid >= orderTotal) {
                status = 'paid';
            } else if (totalPaid > 0) {
                status = 'partial';
            }

            // Update all payments with the calculated status
            for (const payment of payments) {
                await StorageService.updateItemInArray('PAYMENTS', payment.id, { status } as Payment);
            }
        } catch (error) {
            console.error('Error updating payment status:', error);
            throw new Error('Failed to update payment status');
        }
    }

    // ==================== DASHBOARD & ANALYTICS ====================

    /**
     * Get dashboard stats
     */
    static async getDashboardStats(): Promise<DashboardStats> {
        try {
            const [
                serviceOrders,
                customers,
                parts,
                payments,
            ] = await Promise.all([
                this.getServiceOrders(),
                this.getCustomers(),
                this.getParts(),
                StorageService.getData<Payment[]>('PAYMENTS') || [],
            ]);

            const today = new Date();
            const todayOrders = serviceOrders.filter(order =>
                new Date(order.createdAt).toDateString() === today.toDateString()
            );

            const lowStockParts = parts.filter(part => part.currentStock <= part.minStock);

            const totalRevenue = (payments || [])
                .filter(p => p.status === 'paid')
                .reduce((sum, p) => sum + p.amount, 0);

            const currentMonth = today.getMonth();
            const currentYear = today.getFullYear();
            const monthlyRevenue = (payments || [])
                .filter(p =>
                    p.status === 'paid' &&
                    new Date(p.paymentDate).getMonth() === currentMonth &&
                    new Date(p.paymentDate).getFullYear() === currentYear
                )
                .reduce((sum, p) => sum + p.amount, 0);

            const mechanics = await this.getUsersByRole('mechanic');

            return {
                totalServiceOrders: serviceOrders.length,
                pendingServiceOrders: serviceOrders.filter(o =>
                    o.status === 'new' || o.status === 'in_progress'
                ).length,
                completedToday: todayOrders.filter(o => o.status === 'completed').length,
                lowStockItems: lowStockParts.length,
                totalRevenue,
                monthlyRevenue,
                activeMechanics: mechanics.filter(m => m.isActive).length,
                totalCustomers: customers.length,
            };
        } catch (error) {
            console.error('Error getting dashboard stats:', error);
            throw new Error('Failed to get dashboard stats');
        }
    }

    /**
     * Get recent activities
     */
    static async getRecentActivities(limit: number = 10): Promise<RecentActivity[]> {
        try {
            const activities = await StorageService.getData<RecentActivity[]>('ACTIVITIES') || [];
            return activities
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .slice(0, limit);
        } catch (error) {
            console.error('Error getting recent activities:', error);
            throw new Error('Failed to get recent activities');
        }
    }

    /**
     * Create activity
     */
    static async createActivity(activity: RecentActivity): Promise<void> {
        try {
            await StorageService.appendData('ACTIVITIES', activity);
        } catch (error) {
            console.error('Error creating activity:', error);
            throw new Error('Failed to create activity');
        }
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Sort data helper
     */
    private static sortData<T>(data: T[], sortBy: string, sortOrder: 'asc' | 'desc'): T[] {
        return [...data].sort((a, b) => {
            const aVal = (a as any)[sortBy];
            const bVal = (b as any)[sortBy];

            if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }

    /**
     * Initialize sample data
     */
    static async initializeSampleData(): Promise<void> {
        try {
            // Check if data already exists
            const users = await this.getAllUsers();
            if (users.length > 0) {
                return; // Data already initialized
            }

            // Create sample admin user
            const adminUser: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
                username: 'admin',
                email: 'admin@workshop.com',
                password: 'admin123', // In real app, this should be hashed
                role: 'admin',
                fullName: 'Administrator',
                phone: '081234567890',
                isActive: true,
            };

            await this.createUser(adminUser);

            // Create sample mechanic
            const mechanicUser: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
                username: 'mekanik',
                email: 'mekanik@workshop.com',
                password: 'mekanik123', // In real app, this should be hashed
                role: 'mechanic',
                fullName: 'Mekanik Utama',
                phone: '081234567891',
                isActive: true,
            };

            await this.createUser(mechanicUser);

            // Create sample customers
            const sampleCustomers = [
                {
                    name: 'Budi Santoso',
                    phone: '081234567892',
                    email: 'budi@email.com',
                    address: 'Jl. Merdeka No. 123',
                },
                {
                    name: 'Siti Nurhaliza',
                    phone: '081234567893',
                    email: 'siti@email.com',
                    address: 'Jl. Sudirman No. 456',
                },
            ];

            for (const customerData of sampleCustomers) {
                await this.createCustomer(customerData);
            }

            // Create sample parts
            const sampleParts = [
                {
                    sku: 'OIL-001',
                    name: 'Oli Motor 10W-40',
                    category: 'Oli',
                    currentStock: 50,
                    minStock: 10,
                    purchasePrice: 45000,
                    sellingPrice: 55000,
                    unit: 'liter',
                    supplier: 'PT. Oli Sejahtera',
                },
                {
                    sku: 'TIRE-001',
                    name: 'Ban Depan 80/90-17',
                    category: 'Ban',
                    currentStock: 20,
                    minStock: 5,
                    purchasePrice: 150000,
                    sellingPrice: 180000,
                    unit: 'pcs',
                    supplier: 'PT. Ban Indonesia',
                },
            ];

            for (const partData of sampleParts) {
                await this.createPart(partData);
            }

            console.log('Sample data initialized successfully');
        } catch (error) {
            console.error('Error initializing sample data:', error);
            throw new Error('Failed to initialize sample data');
        }
    }
}

export default DatabaseService;