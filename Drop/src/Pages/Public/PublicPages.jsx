import { useEffect } from 'react';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { Link, useLocation } from 'react-router';
import Header from '../../components/Layout/Header';

export function Home() {
  const location = useLocation();
  useEffect(() => {
    if (!location.hash) return;
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, [location.hash]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Header />
      <Container maxWidth="lg">
        <Box
          id="how-it-works"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
            alignItems: 'center',
            gap: { xs: 3, md: 5 },
            minHeight: { xs: 'auto', md: 510 },
            py: { xs: 7, md: 8 },
          }}
        >
          <Box sx={{ maxWidth: 620 }}>
            <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800, letterSpacing: 1.4 }}>
              WATER DELIVERY, MADE EASIER
            </Typography>
            <Typography
              variant="h1"
              sx={{ fontSize: { xs: '3.3rem', sm: '4.5rem', md: '5rem' }, lineHeight: 1.02, mt: 1.5 }}
            >
              Know what’s in your{' '}
              <Box component="span" sx={{ color: 'primary.main' }}>tank.</Box>
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mt: 2, maxWidth: 540, fontWeight: 400, lineHeight: 1.6 }}>
              Track tank levels, compare local suppliers by distance and capacity, and arrange a refill when you need one.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3 }}>
              <Button component={Link} to="/register" variant="contained" size="large">
                Create an account
              </Button>
              <Button component={Link} to="/login" variant="outlined" size="large">
                Sign in
              </Button>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
              Tools for households, suppliers, and local administrators.
            </Typography>
          </Box>
          <Box
            aria-hidden="true"
            sx={{
              minHeight: { xs: 240, md: 360 },
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              background: (theme) => `radial-gradient(circle, ${theme.palette.primary.light} 0%, ${theme.palette.background.default} 72%)`,
            }}
          >
            <Box
              sx={{
                width: { xs: 115, md: 155 },
                height: { xs: 145, md: 195 },
                borderRadius: '55% 45% 58% 42%',
                transform: 'rotate(45deg)',
                bgcolor: 'primary.main',
                boxShadow: 8,
              }}
            />
          </Box>
        </Box>
        <Box
          id="network"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr) 1.2fr' },
            gap: 2,
            alignItems: 'center',
            py: 3,
            borderTop: 1,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          {[
            ['Tank tools', 'HOUSEHOLD MANAGEMENT'],
            ['Local suppliers', 'WATER SERVICES'],
            ['Delivery tracking', 'ORDER UPDATES'],
          ].map(([title, label]) => (
            <Box key={title}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{title}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: 0.8 }}>{label}</Typography>
            </Box>
          ))}
          <Typography variant="body2" color="text.secondary" sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
            Keep household needs and nearby supplier options in one place.
          </Typography>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1} sx={{ py: 3 }}>
          <Typography variant="subtitle2">DROP</Typography>
          <Typography variant="caption" color="text.secondary">SMART WATER DISTRIBUTION & MANAGEMENT</Typography>
        </Stack>
      </Container>
    </Box>
  );
}
