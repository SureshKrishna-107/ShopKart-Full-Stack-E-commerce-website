import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import type { Order } from "../../types/order";
import { getAdminOrders, updateAdminOrderStatus } from "../../services/api";

type OrderStatus = "pending" | "paid" | "delivered";

const getStatus = (order: Order): OrderStatus => {
  if (order.isDelivered) {
    return "delivered";
  }
  if (order.isPaid) {
    return "paid";
  }
  return "pending";
};

const statusToChipColor = (status: OrderStatus): "warning" | "success" | "info" => {
  if (status === "pending") {
    return "warning";
  }
  if (status === "paid") {
    return "info";
  }
  return "success";
};

const userLabel = (order: Order): string => {
  if (!order.user) {
    return "Unknown";
  }
  if (typeof order.user === "string") {
    return order.user;
  }
  return `${order.user.name} (${order.user.email})`;
};

const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = () => {
    setLoading(true);
    getAdminOrders()
      .then((res) => setOrders(res.data))
      .catch(() => {
        toast.error("Failed to load orders");
        setOrders([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      setUpdatingId(orderId);
      await updateAdminOrderStatus(orderId, status);
      toast.success("Order status updated");
      loadOrders();
    } catch (error: unknown) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={2}>
        Orders
      </Typography>

      {orders.length === 0 ? (
        <Alert severity="info">No orders found.</Alert>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>User</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => {
                const status = getStatus(order);
                const isUpdating = updatingId === order._id;

                return (
                  <TableRow key={order._id}>
                    <TableCell>{order._id.slice(-8).toUpperCase()}</TableCell>
                    <TableCell>{userLabel(order)}</TableCell>
                    <TableCell align="right">Rs {order.totalPrice.toFixed(2)}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={status.toUpperCase()}
                        color={statusToChipColor(status)}
                      />
                    </TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleString()}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "inline-flex", gap: 1 }}>
                        {status === "pending" && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => updateStatus(order._id, "paid")}
                            disabled={isUpdating}
                          >
                            Mark Paid
                          </Button>
                        )}
                        {status !== "delivered" && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => updateStatus(order._id, "delivered")}
                            disabled={isUpdating}
                          >
                            Mark Delivered
                          </Button>
                        )}
                        {status !== "pending" && (
                          <Button
                            size="small"
                            color="warning"
                            variant="outlined"
                            onClick={() => updateStatus(order._id, "pending")}
                            disabled={isUpdating}
                          >
                            Reset Pending
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default AdminOrders;
