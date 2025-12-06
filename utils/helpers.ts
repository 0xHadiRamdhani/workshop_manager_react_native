import { Platform } from 'react-native';

/**
 * Format currency to Indonesian Rupiah
 */
export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

/**
 * Format number with thousand separators
 */
export const formatNumber = (number: number): string => {
    return new Intl.NumberFormat('id-ID').format(number);
};

/**
 * Format date to Indonesian format
 */
export const formatDate = (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(dateObj);
};

/**
 * Format date and time
 */
export const formatDateTime = (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(dateObj);
};

/**
 * Format time only
 */
export const formatTime = (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    }).format(dateObj);
};

/**
 * Generate unique ID
 */
export const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Generate sequential number with prefix
 */
export const generateSequentialNumber = (prefix: string, lastNumber?: number): string => {
    const nextNumber = lastNumber ? lastNumber + 1 : 1;
    const paddedNumber = nextNumber.toString().padStart(6, '0');
    return `${prefix}${paddedNumber}`;
};

/**
 * Generate Service Order Number
 */
export const generateSONumber = (lastNumber?: number): string => {
    const today = new Date();
    const dateStr = today.toISOString().slice(2, 10).replace(/-/g, '');
    const sequential = lastNumber ? lastNumber + 1 : 1;
    const paddedSequential = sequential.toString().padStart(4, '0');
    return `SO${dateStr}${paddedSequential}`;
};

/**
 * Generate Invoice Number
 */
export const generateInvoiceNumber = (lastNumber?: number): string => {
    const today = new Date();
    const dateStr = today.toISOString().slice(2, 10).replace(/-/g, '');
    const sequential = lastNumber ? lastNumber + 1 : 1;
    const paddedSequential = sequential.toString().padStart(4, '0');
    return `INV${dateStr}${paddedSequential}`;
};

/**
 * Validate Indonesian phone number
 */
export const validatePhoneNumber = (phone: string): boolean => {
    // Remove spaces and special characters
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    // Check if it starts with 0 or +62 and has 10-13 digits
    return /^(\+62|0)8[1-9][0-9]{8,11}$/.test(cleanPhone);
};

/**
 * Validate email
 */
export const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Validate license plate number (Indonesian format)
 */
export const validateLicensePlate = (plate: string): boolean => {
    // Format: B 1234 XYZ atau B 1234 XY
    return /^[A-Z]{1,2}\s[0-9]{1,4}\s[A-Z]{1,3}$/.test(plate.toUpperCase());
};

/**
 * Format license plate (uppercase and proper spacing)
 */
export const formatLicensePlate = (plate: string): string => {
    return plate.toUpperCase().replace(/\s+/g, ' ').trim();
};

/**
 * Calculate age from date
 */
export const calculateAge = (date: Date): number => {
    const today = new Date();
    const birthDate = new Date(date);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
};

/**
 * Calculate days between dates
 */
export const daysBetween = (date1: Date, date2: Date): number => {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
};

/**
 * Check if date is today
 */
export const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
};

/**
 * Check if date is in the past
 */
export const isPast = (date: Date): boolean => {
    return date < new Date();
};

/**
 * Check if date is in the future
 */
export const isFuture = (date: Date): boolean => {
    return date > new Date();
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
    func: T,
    wait: number
): T => {
    let timeout: ReturnType<typeof setTimeout>;
    return ((...args: Parameters<T>) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    }) as T;
};

/**
 * Throttle function
 */
export const throttle = <T extends (...args: any[]) => any>(
    func: T,
    limit: number
): T => {
    let inThrottle: boolean;
    return ((...args: Parameters<T>) => {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }) as T;
};

/**
 * Deep clone object
 */
export const deepClone = <T>(obj: T): T => {
    return JSON.parse(JSON.stringify(obj));
};

/**
 * Pick properties from object
 */
export const pick = <T extends Record<string, any>, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> => {
    const result = {} as Pick<T, K>;
    keys.forEach(key => {
        if (key in obj) {
            result[key] = obj[key];
        }
    });
    return result;
};

/**
 * Omit properties from object
 */
export const omit = <T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> => {
    const result = { ...obj };
    keys.forEach(key => {
        delete result[key];
    });
    return result;
};

/**
 * Group array by key
 */
export const groupBy = <T, K extends keyof T>(array: T[], key: K): Record<string, T[]> => {
    return array.reduce((groups, item) => {
        const group = String(item[key]);
        groups[group] = groups[group] || [];
        groups[group].push(item);
        return groups;
    }, {} as Record<string, T[]>);
};

/**
 * Sort array by key
 */
export const sortBy = <T, K extends keyof T>(
    array: T[],
    key: K,
    order: 'asc' | 'desc' = 'asc'
): T[] => {
    return [...array].sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];

        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
    });
};

/**
 * Calculate percentage
 */
export const calculatePercentage = (value: number, total: number): number => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
};

/**
 * Format file size
 */
export const formatFileSize = (bytes: number): string => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Capitalize first letter
 */
export const capitalize = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Convert to title case
 */
export const toTitleCase = (str: string): string => {
    return str.replace(/\w\S*/g, (txt) => {
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
};

/**
 * Truncate text
 */
export const truncate = (str: string, length: number): string => {
    if (str.length <= length) return str;
    return str.substr(0, length) + '...';
};

/**
 * Extract initials from name
 */
export const getInitials = (name: string): string => {
    const words = name.split(' ');
    const initials = words.map(word => word.charAt(0).toUpperCase());
    return initials.join('').substr(0, 2);
};

/**
 * Platform-specific functions
 */
export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
export const isWeb = Platform.OS === 'web';

/**
 * Device-specific constants
 */
export const Device = {
    isTablet: (Platform.OS === 'ios' && (Platform as any).isPad) || (Platform.OS === 'web' && typeof window !== 'undefined' && window.innerWidth > 768),
    isPhone: !((Platform.OS === 'ios' && (Platform as any).isPad)) && Platform.OS !== 'web',
    platform: Platform.OS,
    version: Platform.Version,
};

/**
 * Async delay
 */
export const delay = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Retry async function
 */
export const retry = async <T>(
    fn: () => Promise<T>,
    retries: number = 3,
    delay: number = 1000
): Promise<T> => {
    try {
        return await fn();
    } catch (error) {
        if (retries > 0) {
            await new Promise(resolve => setTimeout(resolve, delay));
            return retry(fn, retries - 1, delay);
        }
        throw error;
    }
};

/**
 * Memoize function
 */
export const memoize = <T extends (...args: any[]) => any>(fn: T): T => {
    const cache = new Map();
    return ((...args: Parameters<T>) => {
        const key = JSON.stringify(args);
        if (cache.has(key)) {
            return cache.get(key);
        }
        const result = fn(...args);
        cache.set(key, result);
        return result;
    }) as T;
};

/**
 * Compose multiple functions
 */
export const compose = <T>(...fns: Array<(arg: T) => T>) => {
    return (value: T) => fns.reduceRight((acc, fn) => fn(acc), value);
};

/**
 * Pipe multiple functions
 */
export const pipe = <T>(...fns: Array<(arg: T) => T>) => {
    return (value: T) => fns.reduce((acc, fn) => fn(acc), value);
};