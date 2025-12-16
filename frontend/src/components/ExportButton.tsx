import { Button, useListContext, useNotify } from 'react-admin';
import DownloadIcon from '@mui/icons-material/Download';

export const ExportButton = () => {
    const { filterValues, sort, resource } = useListContext();
    const notify = useNotify();

    const handleExport = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const queryParams = new URLSearchParams({
                _sort: sort.field,
                _order: sort.order,
                ...Object.fromEntries(
                    Object.entries(filterValues).map(([key, value]) => [key, value?.toString() || ''])
                ),
            });

            const response = await fetch(`http://localhost:8000/api/v1/${resource}/export?${queryParams}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'users.csv';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            notify('Export completed', { type: 'info' });
        } catch (error) {
            notify('Export failed', { type: 'error' });
        }
    };

    return (
        <Button
            onClick={handleExport}
            label="Export"
        >
            <DownloadIcon />
        </Button>
    );
};