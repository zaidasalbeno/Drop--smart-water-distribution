import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

export function Page({ title, subtitle, action, children }) {
  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'flex-end' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 1.1 }}>
            DROP NETWORK · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.25 }}>{title}</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>
        </Box>
        {action}
      </Stack>
      <Stack spacing={2.5}>{children}</Stack>
    </>
  );
}

export function Metric({ label, value, detail, icon = '◈', tone = '' }) {
  return (
    <Card variant="outlined" sx={{ height: '100%', bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: { xs: 2, md: 2.5 }, '&:last-child': { pb: { xs: 2, md: 2.5 } } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {label}
          </Typography>
          <Box
            aria-hidden="true"
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 36,
              height: 36,
              borderRadius: 2,
              bgcolor: tone === 'amber' ? 'secondary.light' : 'primary.light',
              color: tone === 'amber' ? 'secondary.dark' : 'primary.dark',
              fontSize: 18,
            }}
          >
            {icon}
          </Box>
        </Stack>
        <Typography variant="h4" sx={{ mt: 1.5, fontSize: { xs: '1.65rem', md: '1.9rem' } }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{detail}</Typography>
      </CardContent>
    </Card>
  );
}

export function SectionTitle({ title, note, action }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ mb: 2 }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{title}</Typography>
        {note && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{note}</Typography>}
      </Box>
      {action}
    </Stack>
  );
}

const statusColors = {
  pending: 'warning',
  accepted: 'info',
  'in-transit': 'primary',
  rejected: 'error',
  suspended: 'error',
  active: 'success',
  verified: 'success',
  delivered: 'success',
  open: 'warning',
  resolved: 'success',
  unavailable: 'default',
  urgent: 'error',
  flexible: 'default',
};

export function Status({ value }) {
  const key = String(value).toLowerCase().replaceAll(' ', '-');
  return <Chip label={value} size="small" color={statusColors[key] || 'default'} variant="outlined" />;
}

export function DataTable({ headers, children, empty = 'Nothing to show here yet.' }) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="medium" aria-label={headers.join(', ')}>
        <TableHead sx={{ bgcolor: 'primary.light' }}>
          <TableRow>
            {headers.map((header) => (
              <TableCell key={header} component="th" scope="col">{header}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {hasRows ? children : (
            <TableRow>
              <TableCell colSpan={headers.length} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                <Typography variant="body2">{empty}</Typography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function ModalForm({ open, onClose, title, fields, initial = {}, onSave }) {
  const [values, setValues] = useState(initial);
  const save = (event) => {
    event.preventDefault();
    onSave(values);
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={save}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {fields.map((field) => (
              <TextField
                key={field.name}
                required={field.required !== false}
                label={field.label}
                type={field.type || 'text'}
                select={Boolean(field.options)}
                value={values[field.name] ?? ''}
                inputProps={field.min !== undefined ? { min: field.min } : undefined}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    [field.name]: field.type === 'number' ? Number(event.target.value) : event.target.value,
                  }))
                }
              >
                {field.options?.map((option) => (
                  <MenuItem value={option} key={option}>{option}</MenuItem>
                ))}
              </TextField>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="contained" type="submit">Save</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
