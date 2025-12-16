import { Admin, Resource } from 'react-admin';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { dataProvider } from './dataProvider';
import { authProvider } from './authProvider';
import { UserList, UserCreate, UserEdit } from './components';
import { LoginPage } from './LoginPage';
import PeopleIcon from '@mui/icons-material/People';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2', // Deep blue
        },
        secondary: {
            main: '#dc004e',
        },
        background: {
            default: '#f5f5f5',
        },
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h4: {
            fontWeight: 600,
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                },
            },
        },
    },
});

function App() {
    return (
        <ThemeProvider theme={theme}>
            <Admin
                dataProvider={dataProvider}
                authProvider={authProvider}
                requireAuth
                title="RAdmin"
                loginPage={LoginPage}
            >
                <Resource
                    name="users"
                    list={UserList}
                    create={UserCreate}
                    edit={UserEdit}
                    icon={PeopleIcon}
                />
            </Admin>
        </ThemeProvider>
    );
}

export default App;
