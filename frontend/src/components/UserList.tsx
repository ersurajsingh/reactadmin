import {
    List,
    Datagrid,
    TextField,
    EmailField,
    SelectField,
    DateField,
    EditButton,
    DeleteButton,
    TextInput,
    SelectInput,
    TopToolbar,
    CreateButton,
    Pagination,
} from 'react-admin';
import { usePermissions } from 'react-admin';
import { ExportButton } from './ExportButton';
import { BulkUploadButton } from './BulkUploadButton';

const userFilters = [
    <TextInput source="q" label="Search" alwaysOn />,
    <TextInput source="name" label="Name" />,
    <TextInput source="email" label="Email" />,
    <SelectInput
        source="role"
        choices={[
            { id: 'manager', name: 'Manager' },
            { id: 'developer', name: 'Developer' },
        ]}
    />,
    <SelectInput
        source="status"
        choices={[
            { id: 'active', name: 'Active' },
            { id: 'inactive', name: 'Inactive' },
        ]}
    />,
    <SelectInput
        source="account_role"
        choices={[
            { id: 'admin', name: 'Admin' },
            { id: 'corporate_admin', name: 'Corporate Admin' },
            { id: 'end_user', name: 'End User' },
        ]}
    />,
];

export const UserList = () => {
    const { permissions } = usePermissions();

    const listActions = (
        <TopToolbar>
            {permissions === 'admin' && <CreateButton />}
            <ExportButton />
            <BulkUploadButton />
        </TopToolbar>
    );

    return (
        <List
            filters={userFilters}
            sort={{ field: 'created_at', order: 'DESC' }}
            actions={listActions}
            title="Users Management"
            perPage={10}
            pagination={<Pagination />}
            sx={{
                '& .RaDatagrid-table': {
                    minWidth: 800,
                },
            }}
        >
            <Datagrid
                rowClick="edit"
                bulkActionButtons={false}
            >
            <TextField source="id" />
            <TextField source="name" />
            <EmailField source="email" />
            <SelectField
                source="role"
                choices={[
                    { id: 'manager', name: 'Manager' },
                    { id: 'developer', name: 'Developer' },
                ]}
            />
            <SelectField
                source="status"
                choices={[
                    { id: 'active', name: 'Active' },
                    { id: 'inactive', name: 'Inactive' },
                ]}
            />
            <SelectField
                source="account_role"
                choices={[
                    { id: 'admin', name: 'Admin' },
                    { id: 'corporate_admin', name: 'Corporate Admin' },
                    { id: 'end_user', name: 'End User' },
                ]}
            />
            <DateField source="created_at" />
            <DateField source="updated_at" />
            <EditButton />
            <DeleteButton />
        </Datagrid>
    </List>
    );
};