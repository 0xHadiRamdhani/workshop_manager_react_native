import { STORAGE_KEYS, StorageKey } from '@/types/models';
import AsyncStorage from '@react-native-async-storage/async-storage';

export class StorageService {
    /**
     * Save data to AsyncStorage
     */
    static async saveData<T>(key: StorageKey, data: T): Promise<void> {
        try {
            const jsonValue = JSON.stringify(data);
            await AsyncStorage.setItem(STORAGE_KEYS[key], jsonValue);
        } catch (error) {
            console.error(`Error saving data for key ${key}:`, error);
            throw new Error(`Failed to save data: ${error}`);
        }
    }

    /**
     * Get data from AsyncStorage
     */
    static async getData<T>(key: StorageKey): Promise<T | null> {
        try {
            const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS[key]);
            return jsonValue != null ? JSON.parse(jsonValue) : null;
        } catch (error) {
            console.error(`Error getting data for key ${key}:`, error);
            throw new Error(`Failed to get data: ${error}`);
        }
    }

    /**
     * Update existing data
     */
    static async updateData<T>(key: StorageKey, data: T): Promise<void> {
        return this.saveData(key, data);
    }

    /**
     * Delete data from AsyncStorage
     */
    static async deleteData(key: StorageKey): Promise<void> {
        try {
            await AsyncStorage.removeItem(STORAGE_KEYS[key]);
        } catch (error) {
            console.error(`Error deleting data for key ${key}:`, error);
            throw new Error(`Failed to delete data: ${error}`);
        }
    }

    /**
     * Append new item to existing array data
     */
    static async appendData<T>(key: StorageKey, newItem: T): Promise<void> {
        try {
            const existingData = await this.getData<T[]>(key) || [];
            const updatedData = [...existingData, newItem];
            await this.saveData(key, updatedData);
        } catch (error) {
            console.error(`Error appending data for key ${key}:`, error);
            throw new Error(`Failed to append data: ${error}`);
        }
    }

    /**
     * Update item in array by ID
     */
    static async updateItemInArray<T extends { id: string }>(
        key: StorageKey,
        itemId: string,
        updates: Partial<T>
    ): Promise<void> {
        try {
            const existingData = await this.getData<T[]>(key) || [];
            const updatedData = existingData.map(item =>
                item.id === itemId ? { ...item, ...updates } : item
            );
            await this.saveData(key, updatedData);
        } catch (error) {
            console.error(`Error updating item in array for key ${key}:`, error);
            throw new Error(`Failed to update item: ${error}`);
        }
    }

    /**
     * Remove item from array by ID
     */
    static async removeItemFromArray<T extends { id: string }>(
        key: StorageKey,
        itemId: string
    ): Promise<void> {
        try {
            const existingData = await this.getData<T[]>(key) || [];
            const updatedData = existingData.filter(item => item.id !== itemId);
            await this.saveData(key, updatedData);
        } catch (error) {
            console.error(`Error removing item from array for key ${key}:`, error);
            throw new Error(`Failed to remove item: ${error}`);
        }
    }

    /**
     * Find item in array by ID
     */
    static async findItemInArray<T extends { id: string }>(
        key: StorageKey,
        itemId: string
    ): Promise<T | null> {
        try {
            const existingData = await this.getData<T[]>(key) || [];
            return existingData.find(item => item.id === itemId) || null;
        } catch (error) {
            console.error(`Error finding item in array for key ${key}:`, error);
            throw new Error(`Failed to find item: ${error}`);
        }
    }

    /**
     * Clear all workshop data (use with caution)
     */
    static async clearAllData(): Promise<void> {
        try {
            const keys = Object.values(STORAGE_KEYS);
            await AsyncStorage.multiRemove(keys);
        } catch (error) {
            console.error('Error clearing all data:', error);
            throw new Error(`Failed to clear all data: ${error}`);
        }
    }

    /**
     * Get all keys (for debugging)
     */
    static async getAllKeys(): Promise<string[]> {
        try {
            const keys = await AsyncStorage.getAllKeys();
            return [...keys]; // Convert readonly array to mutable array
        } catch (error) {
            console.error('Error getting all keys:', error);
            throw new Error(`Failed to get all keys: ${error}`);
        }
    }

    /**
     * Backup data to JSON string
     */
    static async backupData(): Promise<string> {
        try {
            const backup: Record<string, any> = {};

            for (const [key, storageKey] of Object.entries(STORAGE_KEYS)) {
                const data = await AsyncStorage.getItem(storageKey);
                if (data) {
                    backup[key] = JSON.parse(data);
                }
            }

            return JSON.stringify(backup, null, 2);
        } catch (error) {
            console.error('Error creating backup:', error);
            throw new Error(`Failed to create backup: ${error}`);
        }
    }

    /**
     * Restore data from JSON string
     */
    static async restoreData(backupJson: string): Promise<void> {
        try {
            const backup = JSON.parse(backupJson);

            for (const [key, data] of Object.entries(backup)) {
                const storageKey = STORAGE_KEYS[key as keyof typeof STORAGE_KEYS];
                if (storageKey) {
                    await AsyncStorage.setItem(storageKey, JSON.stringify(data));
                }
            }
        } catch (error) {
            console.error('Error restoring data:', error);
            throw new Error(`Failed to restore data: ${error}`);
        }
    }

    /**
     * Check if storage is available
     */
    static async isStorageAvailable(): Promise<boolean> {
        try {
            await AsyncStorage.setItem('@test', 'test');
            await AsyncStorage.removeItem('@test');
            return true;
        } catch (error) {
            console.error('Storage not available:', error);
            return false;
        }
    }

    /**
     * Get storage usage info
     */
    static async getStorageInfo(): Promise<{
        totalKeys: number;
        totalSize: number;
        keys: string[];
    }> {
        try {
            const keys = await this.getAllKeys();
            let totalSize = 0;

            for (const key of keys) {
                const value = await AsyncStorage.getItem(key);
                if (value) {
                    totalSize += new Blob([value]).size;
                }
            }

            return {
                totalKeys: keys.length,
                totalSize,
                keys
            };
        } catch (error) {
            console.error('Error getting storage info:', error);
            throw new Error(`Failed to get storage info: ${error}`);
        }
    }
}

export default StorageService;