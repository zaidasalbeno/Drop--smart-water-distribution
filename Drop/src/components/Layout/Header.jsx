import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import { Link } from 'react-router';

export default function Header() {
  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{ color: 'text.primary', bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
    >
      <Toolbar disableGutters sx={{ minHeight: 76 }}>
        <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            component={Link}
            to="/"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'inherit', textDecoration: 'none' }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'common.white',
                fontSize: 23,
                fontWeight: 800,
              }}
            >
              d.
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1 }}>
                drop.
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: 1.1 }}>
                WATER, IN FLOW
              </Typography>
            </Box>
          </Box>
          <Stack direction="row" spacing={{ xs: 0.5, sm: 1.5 }} alignItems="center" sx={{ ml: 'auto' }}>
            <Button component={Link} to="/#how-it-works" color="inherit" sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
              How it works
            </Button>
            <Button component={Link} to="/#network" color="inherit" sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
              Our network
            </Button>
            <Button component={Link} to="/login" color="inherit">
              Sign in
            </Button>
            <Button component={Link} to="/register" variant="contained" size="small">
              Get started
            </Button>
          </Stack>
        </Container>
      </Toolbar>
    </AppBar>
  );
}
