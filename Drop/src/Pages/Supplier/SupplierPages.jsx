import { Box, Paper, TableCell, TableRow } from '@mui/material';
import { useApp } from '../../Hooks/useApp';
import {
  DataTable,
  Metric,
  Page,
  SectionTitle,
  Status,
} from '../../components/Shared/DashboardParts';
import { prioritizeRequests } from '../../data';

export function SupplierDashboard() {
  const { data, user } = useApp();
  const r = data.requests.filter((x) => x.supplierId === user.id);
  return (
    <Page title={`Welcome, ${user.name}`} subtitle="Your delivery operations at a glance.">
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2 }}>
        <Metric
          label="INCOMING REQUESTS"
          value={r.filter((x) => x.status === 'Pending').length}
          detail="Awaiting response"
          icon="↙"
        />
        <Metric
          label="ACTIVE DELIVERIES"
          value={r.filter((x) => ['Accepted', 'In transit'].includes(x.status)).length}
          detail="Accepted or on the way"
          icon="↗"
        />
        <Metric
          label="COMPLETED"
          value={r.filter((x) => x.status === 'Delivered').length}
          detail="All time"
          icon="✓"
        />
        <Metric
          label="AVAILABILITY"
          value={data.suppliers.find((s) => s.id === user.id)?.available ? 'Open' : 'Paused'}
          detail="Business status"
          icon="◉"
        />
      </Box>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 } }}>
        <SectionTitle
          title="Prioritized requests"
          note="Lowest tank percentage, urgency, then longest wait"
        />
        <RequestsMini
          rows={prioritizeRequests(
            r.filter((x) => x.status === 'Pending'),
            data.tanks,
          )}
        />
      </Paper>
    </Page>
  );
}

export function RequestsMini({ rows }) {
  const { data } = useApp();
  return (
    <DataTable headers={['ORDER', 'HOUSEHOLD', 'VOLUME', 'STATUS']}>
      {rows.map((r) => (
        <TableRow key={r.id}>
          <TableCell>{r.id}</TableCell>
          <TableCell>{data.users.find((u) => u.id === r.userId)?.name}</TableCell>
          <TableCell>{r.gallons} gal</TableCell>
          <TableCell>
            <Status value={r.status} />
          </TableCell>
        </TableRow>
      ))}
    </DataTable>
  );
}

export function History() {
  const { data, user } = useApp();
  const rows = data.requests.filter((r) => r.supplierId === user.id && r.status === 'Delivered');
  return (
    <Page title="Delivery history" subtitle="A record of completed deliveries.">
      <Paper variant="outlined" sx={{ p: { xs: 1, md: 2 } }}>
        <DataTable headers={['ORDER', 'HOUSEHOLD', 'VOLUME', 'DATE']}>
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell>{r.id}</TableCell>
              <TableCell>{data.users.find((u) => u.id === r.userId)?.name}</TableCell>
              <TableCell>{r.gallons} gallons</TableCell>
              <TableCell>
                {new Date(r.deliveredAt || r.createdAt).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
      </Paper>
    </Page>
  );
}
