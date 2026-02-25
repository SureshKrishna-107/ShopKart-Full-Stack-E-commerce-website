import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Paper,
  Typography,
} from "@mui/material";
import toast from "react-hot-toast";
import { getAdminStats } from "../../services/api";

type RecentOrder = {
  _id: string;
  totalPrice: number;
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
  user?: { name?: string; email?: string };
};

type AdminStatsResponse = {
  counts: {
    users: number;
    products: number;
    orders: number;
    pendingOrders: number;
  };
  revenue: {
    paidTotal: number;
  };
  lowStockCount: number;
  recentOrders: RecentOrder[];
};

const metricCards = (
  stats: AdminStatsResponse
): Array<{ label: string; value: string | number; hint?: string }> => [
  { label: "Total Users", value: stats.counts.users },
  { label: "Total Products", value: stats.counts.products },
  { label: "Total Orders", value: stats.counts.orders },
  { label: "Pending Orders", value: stats.counts.pendingOrders },
  { label: "Paid Revenue", value: `Rs ${stats.revenue.paidTotal.toFixed(2)}` },
  { label: "Low Stock (<10)", value: stats.lowStockCount, hint: "Needs restock" },
];

const orderStatus = (order: RecentOrder): "Pending" | "Paid" | "Delivered" => {
  if (order.isDelivered) {
    return "Delivered";
  }
  if (order.isPaid) {
    return "Paid";
  }
  return "Pending";
};

const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then((res) => setStats(res.data))
      .catch(() => {
        toast.error("Failed to load admin dashboard");
        setStats(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!stats) {
    return <Alert severity="error">Unable to load dashboard stats.</Alert>;
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={2}>
        Dashboard
      </Typography>

      <Box
        sx={{
          mb: 2,
          display: "grid",
          gap: 2,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            lg: "1fr 1fr 1fr",
          },
        }}
      >
        {metricCards(stats).map((card) => (
          <Box key={card.label}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  {card.label}
                </Typography>
                <Typography variant="h5" fontWeight={700} mt={0.5}>
                  {card.value}
                </Typography>
                {card.hint && (
                  <Typography variant="caption" color="warning.main">
                    {card.hint}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Box>
        ))}
      </Box>

      <Paper sx={{ p: 2.5, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} mb={1}>
          Recent Orders
        </Typography>
        {stats.recentOrders.length === 0 ? (
          <Typography color="text.secondary">No orders yet.</Typography>
        ) : (
          <Box sx={{ display: "grid", gap: 1 }}>
            {stats.recentOrders.map((order) => (
              <Box
                key={order._id}
                sx={{
                  p: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 1,
                  flexWrap: "wrap",
                }}
              >
                <Typography variant="body2">
                  {order.user?.name || "Unknown"} ({order.user?.email || "no-email"})
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  Rs {order.totalPrice.toFixed(2)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {orderStatus(order)}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default AdminDashboard;
