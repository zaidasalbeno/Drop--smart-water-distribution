import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';

export function TankRow({ tank, onEdit, onDelete }) {
  const capacity = Number(tank.capacity);
  const level = Number(tank.level);
  const pct =
    Number.isFinite(level) && Number.isFinite(capacity) && capacity > 0
      ? Math.max(0, Math.min(100, Math.round((level / capacity) * 100)))
      : 0;
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{ py: 1.5, borderTop: 1, borderColor: 'divider' }}
    >
      <Box
        aria-hidden="true"
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 40,
          height: 40,
          flexShrink: 0,
          borderRadius: 2,
          bgcolor: 'primary.light',
          color: 'primary.dark',
          fontSize: 18,
        }}
      >
        ◉
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2">{tank.name}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
          {level.toLocaleString()} of {capacity.toLocaleString()} gallons
        </Typography>
        <LinearProgress
          variant="determinate"
          value={pct}
          color={pct < 30 ? 'warning' : 'primary'}
          sx={{ height: 7, borderRadius: 10, bgcolor: 'action.hover' }}
        />
      </Box>
      <Typography variant="subtitle2" sx={{ minWidth: 42, textAlign: 'right' }}>{pct}%</Typography>
      {onEdit && (
        <Stack direction="row" spacing={0.5}>
          <Button size="small" onClick={() => onEdit(tank)}>Edit</Button>
          <Button size="small" color="error" onClick={() => onDelete(tank)}>Delete</Button>
        </Stack>
      )}
    </Stack>
  );
}
