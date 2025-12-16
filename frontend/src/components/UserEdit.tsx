import {
    Edit,
    SimpleForm,
    TextInput,
    SelectInput,
    required,
    email,
    usePermissions,
} from 'react-admin';

export const UserEdit = () => {
    const { permissions } = usePermissions();

    return (
        <Edit title="Edit User">
            <SimpleForm>
                {permissions === 'admin' && (
                    <>
                        <TextInput source="name" validate={[required()]} />
                        <TextInput source="email" type="email" validate={[required(), email()]} />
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
                    </>
                )}
                <SelectInput
                    source="role"
                    choices={[
                        { id: 'manager', name: 'Manager' },
                        { id: 'developer', name: 'Developer' },
                    ]}
                    validate={[required()]}
                />
            </SimpleForm>
        </Edit>
    );
};