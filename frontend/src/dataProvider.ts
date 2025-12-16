import type { DataProvider } from 'react-admin';

const API_URL = 'http://localhost:8001/api/v1'; // Adjust to your backend URL

// Helper to get auth token (implement based on your auth system)
const getAuthToken = () => {
    return localStorage.getItem('authToken'); // Or however you store the token
};

const httpClient = (url: string, options: RequestInit = {}) => {
    const token = getAuthToken();
    return fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
};

export const dataProvider: DataProvider = {
    getList: async (resource, params) => {
        const { page, perPage } = params.pagination || { page: 1, perPage: 10 };
        const { field, order } = params.sort || { field: 'id', order: 'ASC' };
        const filter = params.filter;

        const queryParams = new URLSearchParams({
            _start: ((page - 1) * perPage).toString(),
            _end: (page * perPage).toString(),
            _sort: field,
            _order: order,
            ...Object.fromEntries(
                Object.entries(filter).map(([key, value]) => [key, value?.toString() || ''])
            ),
        });

        const url = `${API_URL}/${resource}?${queryParams}`;
        const response = await httpClient(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const contentRange = response.headers.get('Content-Range');
        
        let total = data.length;
        if (contentRange) {
            const match = contentRange.match(/\/(\d+)$/);
            if (match) {
                total = parseInt(match[1], 10);
            }
        }

        return { data, total };
    },

    getOne: async (resource, params) => {
        const url = `${API_URL}/${resource}/${params.id}`;
        const response = await httpClient(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return { data };
    },

    create: async (resource, params) => {
        const url = `${API_URL}/${resource}`;
        const response = await httpClient(url, {
            method: 'POST',
            body: JSON.stringify(params.data),
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return { data };
    },

    update: async (resource, params) => {
        const url = `${API_URL}/${resource}/${params.id}`;
        const response = await httpClient(url, {
            method: 'PUT',
            body: JSON.stringify(params.data),
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return { data };
    },

    delete: async (resource, params) => {
        const url = `${API_URL}/${resource}/${params.id}`;
        const response = await httpClient(url, {
            method: 'DELETE',
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return { data: params.previousData! };
    },

    getMany: async (resource, params) => {
        const queryParams = new URLSearchParams();
        params.ids.forEach(id => queryParams.append('id', id.toString()));
        
        const url = `${API_URL}/${resource}?${queryParams}`;
        const response = await httpClient(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return { data };
    },

    getManyReference: async (resource, params) => {
        const { page, perPage } = params.pagination;
        const { field, order } = params.sort;
        const filter = { ...params.filter, [params.target]: params.id };

        const queryParams = new URLSearchParams({
            _start: ((page - 1) * perPage).toString(),
            _end: (page * perPage).toString(),
            _sort: field,
            _order: order,
            ...Object.fromEntries(
                Object.entries(filter).map(([key, value]) => [key, value?.toString() || ''])
            ),
        });

        const url = `${API_URL}/${resource}?${queryParams}`;
        const response = await httpClient(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const contentRange = response.headers.get('Content-Range');
        
        let total = data.length;
        if (contentRange) {
            const match = contentRange.match(/\/(\d+)$/);
            if (match) {
                total = parseInt(match[1], 10);
            }
        }

        return { data, total };
    },

    updateMany: async (resource, params) => {
        const responses = await Promise.all(
            params.ids.map(id =>
                httpClient(`${API_URL}/${resource}/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify(params.data),
                })
            )
        );
        
        responses.forEach(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        });

        return { data: params.ids };
    },

    deleteMany: async (resource, params) => {
        const responses = await Promise.all(
            params.ids.map(id =>
                httpClient(`${API_URL}/${resource}/${id}`, {
                    method: 'DELETE',
                })
            )
        );
        
        responses.forEach(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        });

        return { data: params.ids };
    },
};