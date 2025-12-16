import {
    Create,
    SimpleForm,
    TextInput,
    SelectInput,
    required,
    email,
} from 'react-admin';

export const UserCreate = () => (
    <Create title="Create New User">
        <SimpleForm>
            <TextInput source="name" validate={[required()]} />
            <TextInput source="email" type="email" validate={[required(), email()]} />
            <SelectInput
                source="role"
                choices={[
                    { id: 'manager', name: 'Manager' },
                    { id: 'developer', name: 'Developer' },
                ]}
                validate={[required()]}
            />
            <SelectInput
                source="status"
                choices={[
                    { id: 'active', name: 'Active' },
                    { id: 'inactive', name: 'Inactive' },
                ]}
                validate={[required()]}
            />
            <SelectInput
                source="account_role"
                choices={[
                    { id: 'admin', name: 'Admin' },
                    { id: 'corporate_admin', name: 'Corporate Admin' },
                    { id: 'end_user', name: 'End User' },
                ]}
                validate={[required()]}
            />
        </SimpleForm>
    </Create>
);