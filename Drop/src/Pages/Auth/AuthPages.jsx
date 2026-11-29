import { useState } from 'react';
import { Box, Button, Container, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router';
import Header from '../../components/Layout/Header';
import { useApp } from '../../Hooks/useApp';

const base = { household: '/household', supplier: '/supplier', admin: '/admin' };

export function Auth({ mode }) {
  const { data, login, register, setNotice } = useApp();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    role: 'household',
  });
  const navigate = useNavigate();
  const location = useLocation();
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    const message = mode === 'login' ? login(form.email, form.password) : register(form);
    if (message) {
      setNotice(message, 'error');
      return;
    }
    setNotice(mode === 'login' ? 'Welcome back.' : 'Account created and saved in this browser.');
    const signedIn =
      mode === 'login'
        ? data.users.find((account) => account.email.toLowerCase() === form.email.trim().toLowerCase())
        : form;
    const destination = location.state?.from;
    const allowedBase = base[signedIn?.role] || '/household';
    navigate(destination?.startsWith(allowedBase) ? destination : allowedBase, { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Header />
      <Container
        maxWidth="lg"
        sx={{
          minHeight: { md: 'calc(100vh - 76px)' },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 0.9fr' },
          gap: { xs: 3, md: 6 },
          alignItems: 'center',
          py: { xs: 4, md: 6 },
        }}
      >
        <Box sx={{ display: { xs: 'none', md: 'block' }, p: 4, borderRadius: 4, bgcolor: 'primary.light' }}>
          <Typography variant="overline" color="primary.dark" sx={{ fontWeight: 700 }}>
            DROP · LOCAL ACCOUNT
          </Typography>
          <Typography variant="h2" sx={{ mt: 4, maxWidth: 480 }}>
            Stay ahead of your water <Box component="span" sx={{ color: 'primary.main' }}>supply.</Box>
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mt: 2, fontWeight: 400, lineHeight: 1.6 }}>
            Manage tanks, deliveries, and local water services in one place.
          </Typography>
        </Box>
        <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, width: '100%', maxWidth: 480, justifySelf: 'center' }}>
          <Button component={Link} to="/" color="inherit" sx={{ px: 0, minHeight: 32 }}>
            ← Back to home
          </Button>
          <Typography variant="h5" sx={{ mt: 2, fontWeight: 700 }}>
            {mode === 'login' ? 'Welcome back' : 'Create an account'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
            {mode === 'login'
              ? 'Sign in to your DROP workspace on this device.'
              : 'Choose an account type. Your account stays in this browser.'}
          </Typography>
          <Box component="form" onSubmit={submit}>
            <Stack spacing={1.75}>
              {mode === 'register' && (
                <>
                  <TextField
                    required
                    name="name"
                    label={form.role === 'supplier' ? 'Business name' : 'Full name'}
                    value={form.name}
                    onChange={change}
                  />
                  <TextField required select name="role" label="Account type" value={form.role} onChange={change}>
                    <MenuItem value="household">Household</MenuItem>
                    <MenuItem value="supplier">Supplier</MenuItem>
                  </TextField>
                  <TextField required name="phone" label="Phone number" value={form.phone} onChange={change} />
                  <TextField required name="address" label="Service address" value={form.address} onChange={change} />
                </>
              )}
              <TextField
                required
                type="email"
                name="email"
                label="Email address"
                value={form.email}
                onChange={change}
                autoComplete="email"
              />
              <TextField
                required
                type="password"
                name="password"
                label="Password"
                value={form.password}
                onChange={change}
                inputProps={{ minLength: 6 }}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <Button variant="contained" size="large" type="submit">
                {mode === 'login' ? 'Sign in to DROP' : 'Create account'}
              </Button>
            </Stack>
          </Box>
          {mode === 'login' && (
            <Paper variant="outlined" sx={{ mt: 3, p: 2, bgcolor: 'primary.light' }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Box>
                  <Typography variant="subtitle2">Admin access</Typography>
                  <Typography variant="body2" color="text.secondary">Local demo account</Typography>
                </Box>
                <Button
                  size="small"
                  onClick={() => setForm((current) => ({
                    ...current,
                    email: 'admin@drop.local',
                    password: 'DropAdmin2026!',
                  }))}
                >
                  Fill
                </Button>
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                admin@drop.local · DropAdmin2026!
              </Typography>
            </Paper>
          )}
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2.5 }}>
            {mode === 'login' ? 'New to DROP? ' : 'Already have an account? '}
            <Box component={Link} to={mode === 'login' ? '/register' : '/login'} sx={{ color: 'primary.main', fontWeight: 700 }}>
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </Box>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
