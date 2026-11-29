import { useState } from 'react';
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Select,
  Stack,
  TableCell,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Link } from 'react-router';
import { useApp } from '../../Hooks/useApp';
import { setRequestStatus } from '../../data';
import {
  DataTable,
  Metric,
  Page,
  SectionTitle,
  Status,
} from '../../components/Shared/DashboardParts';

export function AdminDashboard() {
  const { data } = useApp();
  const requestStatuses = ['Pending', 'Accepted', 'In transit', 'Delivered'];
  return (
    <Page title="Network overview" subtitle="A clear view of the whole DROP network.">
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2 }}>
        <Metric
          label="TOTAL USERS"
          value={data.users.length}
          detail="Connected accounts"
          icon="♙"
        />
        <Metric
          label="SUPPLIERS"
          value={data.suppliers.length}
          detail={`${data.suppliers.filter((s) => s.verified).length} verified`}
          icon="◈"
        />
        <Metric
          label="OPEN REQUESTS"
          value={data.requests.filter((r) => r.status === 'Pending').length}
          detail="Awaiting response"
          icon="↗"
        />
        <Metric
          label="DELIVERED"
          value={data.requests.filter((r) => r.status === 'Delivered').length}
          detail="All-time network"
          icon="✓"
        />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 } }}>
          <SectionTitle title="Delivery pipeline" note="Requests by current status" />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
            {requestStatuses.map((status) => (
              <Paper key={status} variant="outlined" sx={{ p: 1.5, bgcolor: 'primary.light' }}>
                <Typography variant="body2" color="text.secondary">{status}</Typography>
                <Typography variant="h5" sx={{ mt: 0.5 }}>
                  {data.requests.filter((request) => request.status === status).length}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Paper>
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 } }}>
          <SectionTitle title="Needs attention" />
          <Stack spacing={1.5} alignItems="flex-start">
            <Typography variant="body1">
              {data.suppliers.filter((s) => !s.verified).length} suppliers awaiting verification
            </Typography>
            <Button component={Link} to="/admin/suppliers">Review suppliers</Button>
            <Typography variant="body1">
              {data.complaints.filter((c) => c.status === 'Open').length} open complaints
            </Typography>
            <Button component={Link} to="/admin/complaints">Review complaints</Button>
          </Stack>
        </Paper>
      </Box>
    </Page>
  );
}

export function AdminTable({ kind }) {
  const { data, patch, setNotice } = useApp();
  const [q, setQ] = useState('');
  let rows =
    kind === 'users'
      ? data.users
      : kind === 'suppliers'
        ? data.suppliers
        : kind === 'complaints'
          ? data.complaints
          : data.requests;
  rows = rows.filter((x) => JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
  const change = (key, id, fn, msg) => {
    patch(key, (xs) => xs.map((x) => (x.id === id ? fn(x) : x)));
    setNotice(msg);
  };
  const title = {
    users: 'Users',
    suppliers: 'Suppliers',
    requests: 'Delivery requests',
    complaints: 'Complaints',
  }[kind];
  return (
    <Page title={title} subtitle={`Manage ${title.toLowerCase()} across the DROP network.`}>
      <Box sx={{ display: 'flex', mb: 2 }}>
        <TextField
          size="small"
          placeholder={`Search ${title.toLowerCase()}...`}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </Box>
      <Paper variant="outlined" sx={{ p: { xs: 1, md: 2 }, overflow: 'hidden' }}>
        <DataTable
          headers={
            kind === 'users'
              ? ['USER', 'ROLE', 'STATUS', 'ACTIONS']
              : kind === 'suppliers'
                ? ['SUPPLIER', 'PRICE', 'CAPACITY', 'VERIFICATION', 'ACTIONS']
                : kind === 'requests'
                  ? ['ORDER', 'HOUSEHOLD', 'SUPPLIER', 'VOLUME', 'STATUS']
                  : ['CASE', 'SUBJECT', 'USER', 'STATUS', 'ACTIONS']
          }
        >
          {kind === 'users'
            ? rows.map((x) => (
                <TableRow key={x.id}>
                  <TableCell>
                    <Typography variant="subtitle2">{x.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{x.email}</Typography>
                  </TableCell>
                  <TableCell>{x.role}</TableCell>
                  <TableCell>
                    <Status value={x.active ? 'Active' : 'Suspended'} />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      onClick={() =>
                        change(
                          'users',
                          x.id,
                          (r) => ({ ...r, active: !r.active }),
                          'User status updated.',
                        )
                      }
                    >
                      {x.active ? 'Suspend' : 'Activate'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            : kind === 'suppliers'
              ? rows.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>
                      <Typography variant="subtitle2">{x.name}</Typography>
                    </TableCell>
                    <TableCell>${x.price}</TableCell>
                    <TableCell>{x.capacity} gal</TableCell>
                    <TableCell>
                      <Status value={x.verified ? 'Verified' : 'Unverified'} />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() =>
                          change(
                            'suppliers',
                            x.id,
                            (r) => ({ ...r, verified: !r.verified }),
                            `Supplier verification updated.`,
                          )
                        }
                      >
                        {x.verified ? 'Revoke' : 'Verify'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              : kind === 'requests'
                ? rows.map((x) => (
                    <TableRow key={x.id}>
                      <TableCell>{x.id}</TableCell>
                      <TableCell>{data.users.find((u) => u.id === x.userId)?.name}</TableCell>
                      <TableCell>
                        {data.suppliers.find((s) => s.id === x.supplierId)?.name || 'Unassigned'}
                      </TableCell>
                      <TableCell>{x.gallons} gal</TableCell>
                      <TableCell>
                        <Select
                          size="small"
                          value={x.status}
                          onChange={(e) =>
                            change(
                              'requests',
                              x.id,
                              (r) => setRequestStatus(r, e.target.value),
                              'Delivery status updated.',
                            )
                          }
                        >
                          {['Pending', 'Accepted', 'In transit', 'Delivered', 'Rejected'].map(
                            (v) => (
                              <MenuItem value={v} key={v}>
                                {v}
                              </MenuItem>
                            ),
                          )}
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))
                : rows.map((x) => (
                    <TableRow key={x.id}>
                      <TableCell>{x.id}</TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">{x.subject}</Typography>
                        <Typography variant="body2" color="text.secondary">{x.description}</Typography>
                      </TableCell>
                      <TableCell>{data.users.find((u) => u.id === x.userId)?.name}</TableCell>
                      <TableCell>
                        <Status value={x.status} />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          onClick={() =>
                            change(
                              'complaints',
                              x.id,
                              (r) => ({ ...r, status: r.status === 'Open' ? 'Resolved' : 'Open' }),
                              'Complaint updated.',
                            )
                          }
                        >
                          {x.status === 'Open' ? 'Resolve' : 'Reopen'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
        </DataTable>
      </Paper>
    </Page>
  );
}
