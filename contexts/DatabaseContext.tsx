import React, { createContext, ReactNode, useContext } from 'react';
import { DatabaseService } from '../services/database';

// Create the database context
const DatabaseContext = createContext<DatabaseService | undefined>(undefined);

// Database provider component
export const DatabaseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const database = new DatabaseService();

    return (
        <DatabaseContext.Provider value={database}>
            {children}
        </DatabaseContext.Provider>
    );
};

// Custom hook to use the database
export const useDatabase = (): DatabaseService => {
    const context = useContext(DatabaseContext);
    if (!context) {
        throw new Error('useDatabase must be used within a DatabaseProvider');
    }
    return context;
};