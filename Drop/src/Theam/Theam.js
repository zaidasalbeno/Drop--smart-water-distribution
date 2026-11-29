import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0b78a0', dark: '#095d7e', light: '#d6edf5' },
    secondary: { main: '#a9633f' },
    background: { default: '#eaf4f8', paper: '#f8fcff' },
    text: { primary: '#153948', secondary: '#587480' },
    success: { main: '#327b68' },
    divider: '#cfdee7',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-.045em' },
    h2: { fontWeight: 700, letterSpacing: '-.035em' },
    h3: { fontWeight: 700, letterSpacing: '-.025em' },
    h4: { fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-.025em' },
    body1: { fontSize: '1rem', lineHeight: 1.6 },
    body2: { fontSize: '0.9rem', lineHeight: 1.55 },
    subtitle1: { fontSize: '1rem', fontWeight: 600 },
    subtitle2: { fontSize: '0.9rem', fontWeight: 600 },
    caption: { fontSize: '0.8rem', lineHeight: 1.45 },
    button: { textTransform: 'none', fontSize: '0.875rem', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: { root: { borderRadius: 8, paddingInline: 18, minHeight: 40, boxShadow: 'none' } },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', borderRadius: 12 },
      },
    },
    MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { padding: '14px 16px', fontSize: '0.9rem' },
        head: { fontSize: '0.8rem', fontWeight: 700, color: '#486b7a' },
      },
    },
    MuiInputBase: { styleOverrides: { root: { fontSize: '0.875rem' } } },
    MuiInputLabel: { styleOverrides: { root: { fontSize: '0.9rem' } } },
    MuiChip: { styleOverrides: { label: { fontSize: '0.8rem' } } },
  },
});

export default theme;
