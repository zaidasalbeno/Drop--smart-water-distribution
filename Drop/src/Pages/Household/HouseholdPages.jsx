/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps, react-hooks/purity */
import { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  MenuItem,
  Paper,
  Select,
  Stack,
  TableCell,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Link, useNavigate, useParams } from 'react-router';
import { useApp } from '../../Hooks/useApp';
import {
  DataTable,
  Metric,
  ModalForm,
  Page,
  SectionTitle,
  Status,
} from '../../components/Shared/DashboardParts';
import { TankRow } from '../../components/Household/TankRow';
import {
  distanceInMiles,
  isInCurrentMonth,
  matchSuppliers,
  prioritizeRequests,
  setRequestStatus,
} from '../../data';

const panelSx = { p: { xs: 2, md: 2.5 }, borderColor: 'divider', bgcolor: 'background.paper' };
const metricGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
  gap: 2,
};
const dashboardGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
  gap: 2,
};
const toolbarSx = {
  display: 'flex',
  gap: 1.5,
  mb: 2,
  '& > .MuiTextField-root': { minWidth: { xs: 0, sm: 220 }, flex: { xs: 1, sm: 'initial' } },
};

export function HouseholdDashboard() {
  const { data, user } = useApp();
  const tanks = data.tanks.filter((t) => t.userId === user.id);
  const requests = data.requests.filter((r) => r.userId === user.id);
  const active = requests.filter((r) => ['Pending', 'Accepted', 'In transit'].includes(r.status));
  const completedThisMonth = requests.filter(
    (request) =>
      request.status === 'Delivered' &&
      isInCurrentMonth(request.deliveredAt || request.createdAt),
  ).length;
  const total = tanks.reduce((a, t) => a + Number(t.capacity), 0);
  const level = tanks.reduce((a, t) => a + Number(t.level), 0);
  return (
    <Page
      title={`Good morning, ${user.name.split(' ')[0]}`}
      subtitle="Here's what's happening with your water today."
      action={
        <Button variant="contained" component={Link} to="/household/new-request">
          ＋ New delivery
        </Button>
      }
    >
      <Box sx={metricGridSx}>
        <Metric
          label="TOTAL WATER"
          value={`${level.toLocaleString()} gal`}
          detail={`of ${total.toLocaleString()} gal capacity`}
          icon="◉"
        />
        <Metric
          label="TANK HEALTH"
          value={`${total ? Math.round((level / total) * 100) : 0}%`}
          detail="Average across your tanks"
          icon="⌁"
          tone="mint"
        />
        <Metric
          label="ACTIVE DELIVERIES"
          value={active.length}
          detail={`${active.filter((r) => r.status === 'In transit').length} currently on the way`}
          icon="↗"
          tone="amber"
        />
        <Metric
          label="THIS MONTH"
          value={completedThisMonth}
          detail="Successful deliveries"
          icon="▤"
        />
      </Box>
      <Box sx={dashboardGridSx}>
        <Paper variant="outlined" sx={panelSx}>
          <SectionTitle
            title="Tank overview"
            note="Your household water at a glance"
            action={
              <Button component={Link} to="/household/tanks" size="small">
                All tanks →
              </Button>
            }
          />
          {tanks.length ? (
            tanks.map((t) => <TankRow key={t.id} tank={t} />)
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
              No tanks yet. Add a tank to start tracking.
            </Typography>
          )}
        </Paper>
        <Paper variant="outlined" sx={panelSx}>
          <SectionTitle
            title="Recent deliveries"
            note="Your latest orders"
            action={
              <Button component={Link} to="/household/requests" size="small">
                View all →
              </Button>
            }
          />
          <DataTable headers={['ORDER', 'SUPPLIER', 'STATUS']}>
            {requests.slice(0, 3).map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Typography variant="subtitle2">{r.id}</Typography>
                  <Typography variant="body2" color="text.secondary">{r.gallons} gallons</Typography>
                </TableCell>
                <TableCell>{data.suppliers.find((s) => s.id === r.supplierId)?.name || 'Matching'}</TableCell>
                <TableCell>
                  <Status value={r.status} />
                </TableCell>
              </TableRow>
            ))}
          </DataTable>
        </Paper>
      </Box>
      <Paper
        variant="outlined"
        sx={{ ...panelSx, display: 'flex', alignItems: 'center', gap: 2, bgcolor: 'primary.light', flexWrap: 'wrap' }}
      >
        <Typography aria-hidden="true" color="primary.main" variant="h5">✳</Typography>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography variant="subtitle1">Plan your next refill</Typography>
          <Typography variant="body2" color="text.secondary">
            Consider scheduling a refill when a tank drops below 30%.
          </Typography>
        </Box>
        <Button component={Link} to="/household/suppliers">
          Find a supplier →
        </Button>
      </Paper>
    </Page>
  );
}

export function Tanks() {
  const { data, user, patch, setNotice } = useApp();
  const rows = data.tanks.filter((t) => t.userId === user.id);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const fields = [
    { name: 'name', label: 'Tank name' },
    { name: 'capacity', label: 'Capacity (gallons)', type: 'number', min: 1 },
    { name: 'level', label: 'Current water (gallons)', type: 'number', min: 0 },
  ];
  const save = (v) => {
    if (v.level > v.capacity) return setNotice('Water level cannot exceed tank capacity.', 'error');
    patch('tanks', (list) =>
      editing
        ? list.map((t) => (t.id === editing.id ? { ...t, ...v } : t))
        : [...list, { ...v, id: `t${Date.now()}`, userId: user.id }],
    );
    setOpen(false);
    setNotice('Tank saved successfully.');
  };
  return (
    <Page
      title="My tanks"
      subtitle="Keep your household water levels in check."
      action={
        <Button
          variant="contained"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          ＋ Add tank
        </Button>
      }
    >
      <Paper variant="outlined" sx={panelSx}>
        <SectionTitle
          title="Your tanks"
          note={`${rows.length} tank${rows.length === 1 ? '' : 's'} connected`}
        />
        {rows.length ? (
          rows.map((t) => (
            <TankRow
              key={t.id}
              tank={t}
              onEdit={(v) => {
                setEditing(v);
                setOpen(true);
              }}
              onDelete={(v) => {
                if (confirm(`Delete ${v.name}?`)) {
                  patch('tanks', (list) => list.filter((x) => x.id !== v.id));
                  setNotice('Tank deleted.');
                }
              }}
            />
          ))
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
            No tanks yet. Add your first tank to start tracking water.
          </Typography>
        )}
      </Paper>
      <ModalForm
        key={editing?.id || 'new'}
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit tank' : 'Add a tank'}
        fields={fields}
        initial={editing || { name: '', capacity: 1000, level: 0 }}
        onSave={save}
      />
    </Page>
  );
}

export function Suppliers() {
  const { data, user, patch, setNotice } = useApp();
  const myTanks = data.tanks.filter((t) => t.userId === user.id);
  const [gallons, setGallons] = useState(500);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recommended');
  const matches = matchSuppliers(data.suppliers, gallons, user);
  const matchIds = new Set(matches.map((supplier) => supplier.id));
  const distanceById = new Map(
    data.suppliers.map((supplier) => [supplier.id, distanceInMiles(user, supplier)]),
  );
  const ranked = data.suppliers
    .filter((supplier) => supplier.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => {
      if (sort === 'recommended' && matchIds.has(a.id) !== matchIds.has(b.id))
        return Number(matchIds.has(b.id)) - Number(matchIds.has(a.id));
      if (sort === 'distance')
        return (distanceById.get(a.id) ?? Infinity) - (distanceById.get(b.id) ?? Infinity);
      if (sort === 'rating') return Number(b.rating || 0) - Number(a.rating || 0);
      return Number(a.price ?? Infinity) - Number(b.price ?? Infinity);
    });
  const create = (s) => {
    if (!matchIds.has(s.id))
      return setNotice('This supplier is not available for that delivery size.', 'error');
    const tank = myTanks[0];
    if (!tank) return setNotice('Add a tank before requesting a delivery.', 'error');
    const req = {
      id: `D-${Date.now().toString().slice(-5)}`,
      userId: user.id,
      supplierId: s.id,
      tankId: tank.id,
      gallons: Number(gallons),
      urgency: tank.level / tank.capacity < 0.2 ? 3 : 2,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      address: user.address,
    };
    patch('requests', (r) => [req, ...r]);
    setNotice(`Request sent to ${s.name}.`);
  };
  return (
    <Page
      title="Find a supplier"
      subtitle="Browse every local supplier. Check availability and capacity before requesting a delivery."
    >
      <Paper
        variant="outlined"
        sx={{ ...panelSx, mb: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: 'primary.light', flexWrap: 'wrap' }}
      >
        <Typography aria-hidden="true" color="primary.main" variant="h5">✳</Typography>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography variant="subtitle1">Smart matching, made simple.</Typography>
          <Typography variant="body2" color="text.secondary">
            Suppliers that can fill this order appear first. Paused and undersized suppliers remain
            visible.
          </Typography>
        </Box>
        <TextField
          label="Delivery size (gal)"
          type="number"
          size="small"
          value={gallons}
          onChange={(e) => setGallons(Number(e.target.value))}
          inputProps={{ min: 1 }}
        />
      </Paper>
      <Box sx={toolbarSx}>
        <TextField
          size="small"
          placeholder="Search suppliers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select size="small" value={sort} onChange={(e) => setSort(e.target.value)}>
          <MenuItem value="recommended">Recommended</MenuItem>
          <MenuItem value="distance">Nearest first</MenuItem>
          <MenuItem value="rating">Top rated</MenuItem>
        </Select>
      </Box>
      {distanceInMiles(user, user) == null && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Add your location in Profile to compare approximate straight-line distance. Without it,
          eligible suppliers are ordered by price.
        </Alert>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
        {ranked.map((s) => (
          <Card key={s.id} variant="outlined" sx={{ bgcolor: 'background.paper', height: '100%' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.dark' }}>{s.name[0]}</Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2">{s.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    ★ {s.rating} ·{' '}
                    {distanceById.get(s.id) == null
                      ? 'Distance unavailable'
                      : `${distanceById.get(s.id).toFixed(1)} mi away`}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={s.available ? 'Available' : 'Paused'}
                  color={s.available ? 'success' : 'default'}
                  variant="outlined"
                />
                {s.verified && (
                  <Chip size="small" label="Verified" color="success" variant="outlined" />
                )}
              </Stack>
              {matches[0]?.id === s.id && (
                <Chip label="Best match" size="small" color="primary" sx={{ mt: 1.5 }} />
              )}
              <Typography variant="body2" color="text.secondary" sx={{ my: 1.5, minHeight: 44 }}>
                {s.services || 'No service details provided.'}
              </Typography>
              <Divider />
              <Stack direction="row" justifyContent="space-between" spacing={1} sx={{ py: 1.5 }}>
                <Typography variant="body2" color="text.secondary">
                  Price / gal<Typography component="span" variant="subtitle2" sx={{ display: 'block', color: 'text.primary' }}>
                    ${Number(s.price).toFixed(3)}
                  </Typography>
                </Typography>
                <Typography variant="body2" color="text.secondary" align="right">
                  Capacity<Typography component="span" variant="subtitle2" sx={{ display: 'block', color: 'text.primary' }}>
                    {Number(s.capacity).toLocaleString()} gal
                  </Typography>
                </Typography>
              </Stack>
              <Button
                fullWidth
                variant="contained"
                disabled={!matchIds.has(s.id)}
                onClick={() => create(s)}
              >
                {matchIds.has(s.id)
                  ? `Request delivery - $${(Number(s.price) * gallons).toFixed(2)}`
                  : s.available
                    ? 'Not enough capacity'
                    : 'Currently unavailable'}
              </Button>
            </CardContent>
          </Card>
        ))}
        {!ranked.length && (
          <Paper variant="outlined" sx={{ ...panelSx, gridColumn: '1 / -1', textAlign: 'center' }}>
            {data.suppliers.length
              ? `No suppliers match: ${search}. Try another search.`
              : 'No suppliers have joined yet. Check back later.'}
          </Paper>
        )}
      </Box>
      <Typography variant="body2" color="text.secondary">
        Eligible suppliers are ranked by approximate straight-line distance, then price.
      </Typography>
    </Page>
  );
}

export function NewRequest() {
  const nav = useNavigate();
  const { data, user, patch, setNotice } = useApp();
  const tanks = data.tanks.filter((t) => t.userId === user.id);
  const [vals, setVals] = useState({ tankId: tanks[0]?.id || '', gallons: 500, urgency: 2 });
  const matches = matchSuppliers(data.suppliers, vals.gallons, user);
  const [supplier, setSupplier] = useState('');
  useEffect(() => setSupplier(matches[0]?.id || ''), [vals.gallons, data.suppliers]);
  const submit = (e) => {
    e.preventDefault();
    if (!vals.tankId) return setNotice('Please add a tank before requesting a delivery.', 'error');
    const tank = tanks.find((t) => t.id === vals.tankId);
    const gallons = Number(vals.gallons);
    if (!Number.isFinite(gallons) || gallons <= 0)
      return setNotice('Delivery size must be greater than zero.', 'error');
    if (!tank) return setNotice('Choose a valid tank for this delivery.', 'error');
    if (gallons > Number(tank.capacity))
      return setNotice('Delivery size cannot exceed tank capacity.', 'error');
    const target = data.suppliers.find((s) => s.id === supplier);
    const req = {
      id: `D-${Date.now().toString().slice(-5)}`,
      userId: user.id,
      tankId: tank.id,
      supplierId: target?.id || null,
      gallons,
      urgency: Number(vals.urgency),
      status: 'Pending',
      createdAt: new Date().toISOString(),
      address: user.address,
    };
    patch('requests', (r) => [req, ...r]);
    setNotice('Delivery request created.');
    nav('/household/requests');
  };
  return (
    <Page
      title="New delivery request"
      subtitle="Tell us what you need and we'll find the right supplier."
    >
      <Paper variant="outlined" sx={{ ...panelSx, width: '100%', maxWidth: 720 }}>
        <form onSubmit={submit}>
          <Stack spacing={2.5}>
            <TextField
              required
              select
              label="Deliver to tank"
              value={vals.tankId}
              onChange={(e) => setVals({ ...vals, tankId: e.target.value })}
            >
              {tanks.map((t) => (
                <MenuItem key={t.id} value={t.id}>
                  {t.name} · {t.level}/{t.capacity} gal
                </MenuItem>
              ))}
            </TextField>
            <TextField
              required
              type="number"
              label="Delivery size (gallons)"
              value={vals.gallons}
              inputProps={{ min: 1 }}
              onChange={(e) => setVals({ ...vals, gallons: Number(e.target.value) })}
            />
            <TextField
              select
              label="Urgency"
              value={vals.urgency}
              onChange={(e) => setVals({ ...vals, urgency: Number(e.target.value) })}
            >
              <MenuItem value={1}>Flexible</MenuItem>
              <MenuItem value={2}>Standard</MenuItem>
              <MenuItem value={3}>Urgent</MenuItem>
            </TextField>
            <TextField
              select
              label="Supplier match"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            >
              <MenuItem value="">Find a supplier automatically</MenuItem>
              {matches.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name} · ${s.price}/gal
                  {s.distanceMiles == null ? '' : ` · ${s.distanceMiles.toFixed(1)} mi`}
                </MenuItem>
              ))}
            </TextField>
            <Alert severity="info">
              {matches.length
                ? `${matches.length} available supplier match${matches.length === 1 ? '' : 'es'} for this request.`
                : 'No supplier meets this capacity. You can still submit for admin review.'}
            </Alert>
            {distanceInMiles(user, user) == null && (
              <Alert severity="info">
                Add your location in Profile to rank eligible suppliers by distance.
              </Alert>
            )}
            <Stack direction="row" spacing={1}>
              <Button type="button" onClick={() => nav(-1)}>
                Cancel
              </Button>
              <Button type="submit" variant="contained">
                Submit request →
              </Button>
            </Stack>
          </Stack>
        </form>
      </Paper>
    </Page>
  );
}

export function Requests({ audience = 'household' }) {
  const { data, user, patch, setNotice } = useApp();
  const [filter, setFilter] = useState('All'),
    [query, setQuery] = useState('');
  let rows = data.requests.filter((r) =>
    audience === 'household'
      ? r.userId === user.id
      : audience === 'supplier'
        ? r.supplierId === user.id
        : true,
  );
  rows = prioritizeRequests(
    rows.filter((r) => filter === 'All' || r.status === filter),
    data.tanks,
  ).filter((r) =>
    [r.id, r.address || '', data.users.find((u) => u.id === r.userId)?.name || '']
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const update = (id, status) => {
    patch('requests', (items) =>
      items.map((request) =>
        request.id === id ? setRequestStatus(request, status) : request,
      ),
    );
    setNotice(`Request ${id} updated to ${status.toLowerCase()}.`);
  };
  return (
    <Page
      title={audience === 'supplier' ? 'Incoming requests' : 'Delivery requests'}
      subtitle={
        audience === 'supplier'
          ? 'Review, prioritize, and update your assigned deliveries.'
          : 'Track every delivery request from one place.'
      }
    >
      <Box sx={toolbarSx}>
        <TextField
          size="small"
          placeholder="Search orders..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select size="small" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['All', 'Pending', 'Accepted', 'In transit', 'Delivered', 'Rejected'].map((v) => (
            <MenuItem key={v} value={v}>
              {v === 'All' ? 'All statuses' : v}
            </MenuItem>
          ))}
        </Select>
      </Box>
      <Paper variant="outlined" sx={panelSx}>
        <DataTable
          headers={
            audience === 'supplier'
              ? ['ORDER', 'HOUSEHOLD', 'DELIVERY', 'PRIORITY', 'STATUS', 'ACTIONS']
              : ['ORDER', 'SUPPLIER', 'DELIVERY', 'STATUS', 'PLACED', 'ACTIONS']
          }
        >
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell>
                <Typography variant="subtitle2">{r.id}</Typography>
                <Typography variant="body2" color="text.secondary">{r.gallons} gallons</Typography>
              </TableCell>
              <TableCell>
                {audience === 'supplier'
                  ? data.users.find((u) => u.id === r.userId)?.name
                  : data.suppliers.find((s) => s.id === r.supplierId)?.name || 'Finding match'}
              </TableCell>
              <TableCell>{r.address || '—'}</TableCell>
              {audience === 'supplier' && <TableCell>{r.urgency === 3 ? 'Urgent' : 'Standard'}</TableCell>}
              <TableCell>
                <Status value={r.status} />
              </TableCell>
              {audience !== 'supplier' && <TableCell>{new Date(r.createdAt).toLocaleDateString()}</TableCell>}
              <TableCell>
                <Stack direction="row" spacing={0.5}>
                  {audience === 'supplier' && r.status === 'Pending' && (
                    <>
                      <Button size="small" onClick={() => update(r.id, 'Accepted')}>
                        Accept
                      </Button>
                      <Button size="small" color="error" onClick={() => update(r.id, 'Rejected')}>
                        Decline
                      </Button>
                    </>
                  )}
                  {audience === 'supplier' && r.status === 'Accepted' && (
                    <Button size="small" onClick={() => update(r.id, 'In transit')}>
                      Start delivery
                    </Button>
                  )}
                  {audience === 'supplier' && r.status === 'In transit' && (
                    <Button size="small" onClick={() => update(r.id, 'Delivered')}>
                      Mark delivered
                    </Button>
                  )}
                  {audience === 'household' && (
                    <Button size="small" component={Link} to={`/household/track/${r.id}`}>
                      Track →
                    </Button>
                  )}
                  {audience === 'admin' && (
                    <Select
                      size="small"
                      value={r.status}
                      onChange={(e) => update(r.id, e.target.value)}
                    >
                      {['Pending', 'Accepted', 'In transit', 'Delivered', 'Rejected'].map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
      </Paper>
      {audience !== 'supplier' && (
        <Typography variant="body2" color="text.secondary">
          PRIORITY ORDER · Lowest tank water percentage, highest urgency, then longest waiting time.
        </Typography>
      )}
    </Page>
  );
}

export function TrackRoute() {
  const { id } = useParams(),
    { data, user } = useApp();
  const r = data.requests.find((x) => x.id === id && x.userId === user.id);
  return (
    <Page title={`Track ${id}`} subtitle="Delivery progress, updated by your supplier.">
      <Paper variant="outlined" sx={panelSx}>
        <Status value={r?.status || 'Unknown'} />
        <Typography variant="h5" sx={{ mt: 1.5 }}>
          {data.suppliers.find((s) => s.id === r?.supplierId)?.name || 'Order not found'}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          {r?.gallons} gallons · {r?.address}
        </Typography>
        <Typography variant="body2" color="text.secondary">Pending → Accepted → In transit → Delivered</Typography>
      </Paper>
    </Page>
  );
}

export function Complaints() {
  const { data, user, patch, setNotice } = useApp();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const rows = data.complaints.filter((complaint) => complaint.userId === user.id);
  const submit = (event) => {
    event.preventDefault();
    const cleanSubject = subject.trim();
    const cleanDescription = description.trim();
    if (!cleanSubject || !cleanDescription)
      return setNotice('Add a subject and details before submitting.', 'error');
    patch('complaints', (items) => [
      {
        id: `C-${Date.now().toString().slice(-5)}`,
        userId: user.id,
        subject: cleanSubject,
        description: cleanDescription,
        status: 'Open',
        createdAt: new Date().toISOString(),
      },
      ...items,
    ]);
    setSubject('');
    setDescription('');
    setNotice('Your complaint was sent to the DROP team.');
  };

  return (
    <Page
      title="Complaints and support"
      subtitle="Send an issue to the DROP admin team and follow its status."
    >
      <Paper variant="outlined" sx={{ ...panelSx, width: '100%', maxWidth: 720 }}>
        <SectionTitle
          title="Submit a complaint"
          note="Include enough detail for the team to follow up."
        />
        <form onSubmit={submit}>
          <Stack spacing={2}>
            <TextField
              required
              label="Subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              inputProps={{ maxLength: 100 }}
            />
            <TextField
              required
              multiline
              minRows={4}
              label="What happened?"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              inputProps={{ maxLength: 1000 }}
            />
            <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
              Send complaint
            </Button>
          </Stack>
        </form>
      </Paper>
      <Paper variant="outlined" sx={panelSx}>
        <SectionTitle title="Your complaints" note="Updates from the admin team appear here." />
        <DataTable
          headers={['SUBJECT', 'SUBMITTED', 'STATUS']}
          empty="You have not submitted a complaint yet."
        >
          {rows.map((complaint) => (
            <TableRow key={complaint.id}>
              <TableCell>
                <Typography variant="subtitle2">{complaint.subject}</Typography>
                <Typography variant="body2" color="text.secondary">{complaint.description}</Typography>
              </TableCell>
              <TableCell>{new Date(complaint.createdAt).toLocaleDateString()}</TableCell>
              <TableCell>
                <Status value={complaint.status} />
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
      </Paper>
    </Page>
  );
}

export function Profile({ role }) {
  const { data, user, setUser, patch, setNotice } = useApp();
  const person = data.users.find((x) => x.id === user.id) || user;
  const sup = data.suppliers.find((x) => x.id === user.id);
  const [v, setV] = useState({
    name: person.name,
    email: person.email,
    phone: person.phone || '',
    address: person.address || '',
    latitude: role === 'supplier' ? (sup?.latitude ?? '') : (person.latitude ?? ''),
    longitude: role === 'supplier' ? (sup?.longitude ?? '') : (person.longitude ?? ''),
  });
  const [price, setPrice] = useState(sup?.price || 0),
    [capacity, setCapacity] = useState(sup?.capacity || 0),
    [services, setServices] = useState(sup?.services || ''),
    [available, setAvailable] = useState(sup?.available ?? true);
  const useCurrentLocation = () => {
    if (!navigator.geolocation)
      return setNotice('Location is not available in this browser.', 'error');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setV((current) => ({
          ...current,
          latitude: coords.latitude.toFixed(6),
          longitude: coords.longitude.toFixed(6),
        })),
      () => setNotice('Could not read your location. Enter coordinates manually.', 'error'),
      { enableHighAccuracy: false, timeout: 10000 },
    );
  };
  const save = (e) => {
    e.preventDefault();
    const hasLatitude = v.latitude !== '';
    const hasLongitude = v.longitude !== '';
    if (hasLatitude !== hasLongitude)
      return setNotice('Enter both latitude and longitude.', 'error');
    const latitude = hasLatitude ? Number(v.latitude) : null;
    const longitude = hasLongitude ? Number(v.longitude) : null;
    if (
      hasLatitude &&
      (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
        !Number.isFinite(longitude) || Math.abs(longitude) > 180)
    )
      return setNotice('Enter valid latitude and longitude coordinates.', 'error');
    const profile = { ...v, email: v.email.trim().toLowerCase(), latitude, longitude };
    if (
      data.users.some(
        (account) =>
          account.id !== user.id && account.email?.trim().toLowerCase() === profile.email,
      )
    )
      return setNotice('An account with this email already exists.', 'error');
    if (role === 'supplier') {
      if (!Number.isFinite(Number(price)) || Number(price) < 0)
        return setNotice('Enter a valid price per gallon.', 'error');
      if (!Number.isFinite(Number(capacity)) || Number(capacity) < 0)
        return setNotice('Enter a valid available capacity.', 'error');
    }
    patch('users', (xs) => xs.map((x) => (x.id === user.id ? { ...x, ...profile } : x)));
    setUser({ ...user, ...profile });
    if (role === 'supplier')
      patch('suppliers', (xs) =>
        xs.map((x) =>
          x.id === user.id
            ? {
                ...x,
                name: profile.name,
                latitude: profile.latitude,
                longitude: profile.longitude,
                price: Number(price),
                capacity: Number(capacity),
                services,
                available,
              }
            : x,
        ),
      );
    setNotice('Profile saved successfully.');
  };
  return (
    <Page
      title={role === 'supplier' ? 'Business profile' : 'Your profile'}
      subtitle="Manage your DROP account and service details."
    >
      <Paper variant="outlined" sx={{ ...panelSx, width: '100%', maxWidth: 720 }}>
        <form onSubmit={save}>
          <Stack spacing={2}>
            {Object.keys(v).map((k) => (
              <TextField
                key={k}
                label={k[0].toUpperCase() + k.slice(1)}
                type={
                  ['latitude', 'longitude'].includes(k)
                    ? 'number'
                    : k === 'email'
                      ? 'email'
                      : k === 'phone'
                        ? 'tel'
                        : 'text'
                }
                inputProps={
                  k === 'latitude'
                    ? { step: 'any', min: -90, max: 90 }
                    : k === 'longitude'
                      ? { step: 'any', min: -180, max: 180 }
                      : undefined
                }
                helperText={
                  ['latitude', 'longitude'].includes(k)
                    ? 'Used to estimate supplier distance.'
                    : undefined
                }
                value={v[k]}
                onChange={(e) => setV((current) => ({ ...current, [k]: e.target.value }))}
                required={!['latitude', 'longitude'].includes(k)}
              />
            ))}
            <Button type="button" variant="outlined" onClick={useCurrentLocation}>
              Use current location
            </Button>
            {role === 'supplier' && (
              <>
                <TextField
                  label="Services offered"
                  value={services}
                  onChange={(e) => setServices(e.target.value)}
                />
                <TextField
                  label="Price per gallon"
                  type="number"
                  value={price}
                  inputProps={{ step: 0.001, min: 0 }}
                  onChange={(e) => setPrice(e.target.value)}
                />
                <TextField
                  label="Available capacity (gallons)"
                  type="number"
                  value={capacity}
                  inputProps={{ min: 0 }}
                  onChange={(e) => setCapacity(e.target.value)}
                />
                <Select
                  aria-label="Supplier availability"
                  value={available ? 'Available' : 'Unavailable'}
                  onChange={(e) => setAvailable(e.target.value === 'Available')}
                >
                  <MenuItem value="Available">Available</MenuItem>
                  <MenuItem value="Unavailable">Unavailable</MenuItem>
                </Select>
              </>
            )}
            <Button variant="contained" type="submit" sx={{ alignSelf: 'flex-start' }}>
              Save changes
            </Button>
          </Stack>
        </form>
      </Paper>
    </Page>
  );
}
