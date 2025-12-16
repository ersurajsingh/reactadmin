import type { AuthProvider } from 'react-admin';
import { jwtDecode } from 'jwt-decode';

const API_URL = 'http://localhost:8001/auth'; // Adjust to your backend auth URL

interface DecodedToken {
    sub: string;
    role: string;
    exp?: number;
}

export const authProvider: AuthProvider = {
    login: async ({ username, password }) => {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        if (!response.ok) {
            throw new Error('Invalid credentials');
        }

        const data = await response.json();
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userRole', data.account_role);
        
        return Promise.resolve();
    },

    logout: () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        return Promise.resolve();
    },

    checkAuth: () => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            return Promise.reject();
        }

        try {
            const decoded: DecodedToken = jwtDecode(token);
            if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                // Token expired
                localStorage.removeItem('authToken');
                localStorage.removeItem('userRole');
                return Promise.reject();
            }
            return Promise.resolve();
        } catch (error) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userRole');
            return Promise.reject();
        }
    },

    checkError: (error) => {
        const status = error.status;
        if (status === 401 || status === 403) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userRole');
            return Promise.reject();
        }
        return Promise.resolve();
    },

    getPermissions: () => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            return Promise.reject();
        }

        try {
            const decoded: DecodedToken = jwtDecode(token);
            return Promise.resolve(decoded.role);
        } catch (error) {
            return Promise.reject();
        }
    },
};