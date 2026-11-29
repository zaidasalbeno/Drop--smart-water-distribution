import { useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Paper,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useApp } from '../../Hooks/useApp';

const routes = {
  household: [
    ['Overview', '/household', '⌂'],
    ['My tanks', '/household/tanks', '▤'],
    ['Find suppliers', '/household/suppliers', '⌕'],
    ['Delivery requests', '/household/requests', '↗'],
    ['Complaints & support', '/household/complaints', '!'],
    ['Profile', '/household/profile', '○'],
  ],
  supplier: [
    ['Overview', '/supplier', '⌂'],
    ['Incoming requests', '/supplier/requests', '↙'],
    ['Delivery history', '/supplier/history', '▤'],
    ['Business profile', '/supplier/profile', '○'],
  ],
  admin: [
    ['Overview', '/admin', '⌂'],
    ['Users', '/admin/users', '○'],
    ['Suppliers', '/admin/suppliers', '◇'],
    ['Delivery requests', '/admin/requests', '↗'],
    ['Complaints', '/admin/complaints', '!'],
  ],
};
const base = { household: '/household', supplier: '/supplier', admin: '/admin' };
const roleLabel = (role) =>
  ({ household: 'Household', supplier: 'Supplier', admin: 'Administrator' })[role] || 'Guest';

function Brand() {
  return (
    <Box
      component={Link}
      to="/"
      sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1, pb: 3, color: 'inherit', textDecoration: 'none' }}
    >
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 38,
          height: 38,
          borderRadius: 2,
          bgcolor: 'primary.main',
          color: 'common.white',
          fontWeight: 800,
          fontSize: 21,
        }}
      >
        d.
      </Box>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1 }}>
          drop.
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: 1 }}>
          WATER, IN FLOW
        </Typography>
      </Box>
    </Box>
  );
}

export function Guard({ roles, children }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!roles.includes(user.role)) return <Navigate to={base[user.role] || '/'} replace />;
  return children;
}

export function AppFrame({ children }) {
  const { user, logout, reset, setNotice } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const items = routes[user.role] || [];
  const selectedItem = [...items]
    .sort((a, b) => b[1].length - a[1].length)
    .find(([, path]) => location.pathname === path || location.pathname.startsWith(`${path}/`));

  const sidebar = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
      <Brand />
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 1, pb: 1, fontWeight: 700, letterSpacing: 1.2 }}
      >
        Workspace
      </Typography>
      <Stack spacing={0.5}>
        {items.map(([label, path, icon]) => {
          const selected = selectedItem?.[1] === path;
          return (
            <Button
              key={path}
              component={Link}
              to={path}
              fullWidth
              onClick={() => setMenuOpen(false)}
              aria-current={selected ? 'page' : undefined}
              startIcon={<Box component="span" sx={{ fontSize: 19, width: 20 }}>{icon}</Box>}
              endIcon={label.includes('requests') ? <Box component="span" sx={{ fontSize: 12 }}>{user.role === 'household' ? 2 : 1}</Box> : null}
              sx={{
                justifyContent: 'flex-start',
                textAlign: 'left',
                px: 1.5,
                py: 1,
                color: selected ? 'primary.dark' : 'text.secondary',
                bgcolor: selected ? 'primary.light' : 'transparent',
                '&:hover': { bgcolor: 'primary.light', color: 'primary.dark' },
              }}
            >
              {label}
            </Button>
          );
        })}
      </Stack>
      <Box sx={{ mt: 'auto' }}>
        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'primary.light', borderColor: 'divider' }}>
          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
            Need a hand?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Contact the DROP team for account or delivery support.
          </Typography>
          <Button
            component="a"
            href="mailto:help@drop.demo"
            size="small"
            variant="outlined"
          >
            Email support
          </Button>
        </Paper>
        <Button
          fullWidth
          color="inherit"
          sx={{ mt: 1.5, justifyContent: 'flex-start', color: 'text.secondary' }}
          onClick={() => {
            if (window.confirm('Clear all DROP records saved in this browser?')) reset();
          }}
        >
          Clear local data
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.default' }}>
      <Drawer
        variant="temporary"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        sx={{ display: { md: 'none' }, '& .MuiDrawer-paper': { width: 280, boxSizing: 'border-box' } }}
      >
        {sidebar}
      </Drawer>
      <Box component="aside" sx={{ display: { xs: 'none', md: 'block' }, width: 252, flexShrink: 0 }}>
        <Box
          sx={{
            position: 'fixed',
            inset: '0 auto 0 0',
            width: 252,
            bgcolor: 'background.paper',
            borderRight: 1,
            borderColor: 'divider',
          }}
        >
          {sidebar}
        </Box>
      </Box>
      <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar sx={{ minHeight: 68, px: { xs: 1.5, md: 3 } }}>
            <IconButton
              aria-label="Open navigation"
              onClick={() => setMenuOpen(true)}
              sx={{ display: { md: 'none' }, mr: 1 }}
            >
              ☰
            </IconButton>
            <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 600 }}>
              {roleLabel(user.role)} <Box component="span" sx={{ color: 'divider', mx: 0.5 }}>/</Box>
              <Box component="span" sx={{ color: 'text.primary' }}>{selectedItem?.[0] || 'Overview'}</Box>
            </Typography>
            <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 1.5 }} sx={{ ml: 'auto' }}>
              <Typography variant="caption" color="success.main" sx={{ display: { xs: 'none', sm: 'block' } }}>
                ● System live
              </Typography>
              <IconButton aria-label="Notifications" onClick={() => setNotice('You are all caught up.')}>
                ♧
              </IconButton>
              <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.light', color: 'primary.dark' }}>
                {user.name?.[0]}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{roleLabel(user.role)}</Typography>
              </Box>
              <Button
                size="small"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Sign out
              </Button>
            </Stack>
          </Toolbar>
        </AppBar>
        <Box sx={{ maxWidth: 1320, mx: 'auto', px: { xs: 2, md: 4 }, pt: { xs: 3, md: 4 } }}>
          {children}
          <Divider sx={{ mt: 4 }} />
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            spacing={0.5}
            sx={{ py: 2.5, color: 'text.secondary' }}
          >
            <Typography variant="caption">© 2026 DROP WATER NETWORK</Typography>
            <Typography variant="caption">Water delivery, organized.</Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
