import { Button, usePermissions, useNotify, useRefresh } from 'react-admin';
import { useState } from 'react';
import UploadIcon from '@mui/icons-material/Upload';

export const BulkUploadButton = () => {
    const { permissions } = usePermissions();
    const notify = useNotify();
    const refresh = useRefresh();
    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('http://localhost:8001/api/v1/users/bulk', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            notify(`Bulk upload completed: ${result.created} created, ${result.errors.length} errors`, { type: 'info' });
            refresh();
        } catch (error) {
            notify('Bulk upload failed', { type: 'error' });
        } finally {
            setUploading(false);
        }
    };

    if (permissions !== 'admin') return null;

    return (
        <div>
            <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="bulk-upload-input"
                disabled={uploading}
            />
            <label htmlFor="bulk-upload-input">
                <Button
                    component="span"
                    label="Bulk Upload"
                    disabled={uploading}
                >
                    <UploadIcon />
                </Button>
            </label>
        </div>
    );
};