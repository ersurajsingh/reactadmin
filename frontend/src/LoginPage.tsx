import { Login, LoginForm } from 'react-admin';
import { Box, Typography, Container } from '@mui/material';

export const LoginPage = () => (
    <Box
        sx={{
            backgroundColor: '#f5f5f5',
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
        }}
    >
        <Container maxWidth="sm">
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: 4,
                    backgroundColor: 'black',
                    borderRadius: 3,
                    boxShadow: 3,
                    width: '100%',
                }}
            >
                <Typography variant="h4" component="h1" gutterBottom sx={{ color: '#1976d2', fontWeight: 600 }}>
                    RAdmin
                </Typography>
                <Typography variant="body1" sx={{ mb: 3, textAlign: 'center', color: '#666' }}>
                    Welcome back! Please sign in to continue.
                </Typography>
                <LoginForm
                    sx={{
                        '& .MuiInputLabel-root': {
                            color: '#e13f3fff',
                        },
                        '& .MuiOutlinedInput-root': {
                            '& fieldset': {
                                borderColor: '#ccc',
                            },
                        },
                    }}
                />
            </Box>
        </Container>
    </Box>
);