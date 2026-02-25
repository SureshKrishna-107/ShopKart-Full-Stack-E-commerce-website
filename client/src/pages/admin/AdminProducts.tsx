import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import type { Product } from "../../types/product";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  updateAdminProduct,
} from "../../services/api";

type ProductFormState = {
  title: string;
  description: string;
  price: string;
  discountPercentage: string;
  rating: string;
  stock: string;
  brand: string;
  category: string;
  thumbnail: string;
  imagesCsv: string;
};

const emptyForm: ProductFormState = {
  title: "",
  description: "",
  price: "0",
  discountPercentage: "0",
  rating: "0",
  stock: "0",
  brand: "",
  category: "",
  thumbnail: "",
  imagesCsv: "",
};

const toCsv = (images: string[]): string => images.join(", ");

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(emptyForm);

  const isEditing = useMemo(() => Boolean(editingId), [editingId]);

  const loadProducts = () => {
    setLoading(true);
    getAdminProducts()
      .then((res) => setProducts(res.data))
      .catch(() => {
        toast.error("Failed to load products");
        setProducts([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const startCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (product: Product) => {
    const productId = product._id || String(product.id || "");
    if (!productId) {
      toast.error("Invalid product id");
      return;
    }

    setEditingId(productId);
    setForm({
      title: product.title || "",
      description: product.description || "",
      price: String(product.price ?? 0),
      discountPercentage: String(product.discountPercentage ?? 0),
      rating: String(product.rating ?? 0),
      stock: String(product.stock ?? 0),
      brand: product.brand || "",
      category: product.category || "",
      thumbnail: product.thumbnail || "",
      imagesCsv: Array.isArray(product.images) ? toCsv(product.images) : "",
    });
    setShowForm(true);
  };

  const submitProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const images = form.imagesCsv
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      discountPercentage: Number(form.discountPercentage),
      rating: Number(form.rating),
      stock: Number(form.stock),
      brand: form.brand.trim(),
      category: form.category.trim(),
      thumbnail: form.thumbnail.trim(),
      images,
    };

    if (!payload.title || !payload.description || !payload.category || !payload.thumbnail) {
      toast.error("Title, description, category and thumbnail are required");
      return;
    }

    try {
      setSaving(true);
      if (editingId) {
        await updateAdminProduct(editingId, payload);
        toast.success("Product updated");
      } else {
        await createAdminProduct(payload);
        toast.success("Product created");
      }
      resetForm();
      loadProducts();
    } catch (error: unknown) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const removeProduct = async (id: string) => {
    const confirmed = window.confirm("Delete this product?");
    if (!confirmed) {
      return;
    }

    try {
      await deleteAdminProduct(id);
      toast.success("Product deleted");
      loadProducts();
    } catch (error: unknown) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Failed to delete product");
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
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="h4" fontWeight={700}>
          Products
        </Typography>
        <Button variant="contained" onClick={startCreate}>
          Add Product
        </Button>
      </Box>

      {showForm && (
        <Paper sx={{ p: 2.5, borderRadius: 3, mb: 2 }}>
          <Typography variant="h6" fontWeight={700} mb={1.5}>
            {isEditing ? "Edit Product" : "Create Product"}
          </Typography>

          <form onSubmit={submitProduct}>
            <Box
              sx={{
                display: "grid",
                gap: 1.2,
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              }}
            >
              <TextField
                label="Title"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              />
              <TextField
                label="Category"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              />
              <TextField
                label="Brand"
                value={form.brand}
                onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
              />
              <TextField
                label="Thumbnail URL"
                value={form.thumbnail}
                onChange={(e) => setForm((prev) => ({ ...prev, thumbnail: e.target.value }))}
              />
              <TextField
                label="Price"
                type="number"
                value={form.price}
                onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
              />
              <TextField
                label="Stock"
                type="number"
                value={form.stock}
                onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
              />
              <TextField
                label="Discount %"
                type="number"
                value={form.discountPercentage}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, discountPercentage: e.target.value }))
                }
              />
              <TextField
                label="Rating"
                type="number"
                value={form.rating}
                onChange={(e) => setForm((prev) => ({ ...prev, rating: e.target.value }))}
              />
            </Box>

            <TextField
              fullWidth
              multiline
              minRows={3}
              sx={{ mt: 1.2 }}
              label="Description"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
            <TextField
              fullWidth
              sx={{ mt: 1.2 }}
              label="Images (comma separated URLs)"
              value={form.imagesCsv}
              onChange={(e) => setForm((prev) => ({ ...prev, imagesCsv: e.target.value }))}
            />

            <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
              <Button variant="contained" type="submit" disabled={saving}>
                {saving ? "Saving..." : isEditing ? "Update Product" : "Create Product"}
              </Button>
              <Button variant="outlined" color="inherit" onClick={resetForm}>
                Cancel
              </Button>
            </Box>
          </form>
        </Paper>
      )}

      {products.length === 0 ? (
        <Alert severity="info">No products available.</Alert>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right">Stock</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => {
                const productId = product._id || String(product.id || "");
                if (!productId) {
                  return null;
                }

                return (
                  <TableRow key={productId}>
                    <TableCell>{product.title}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell align="right">Rs {product.price}</TableCell>
                    <TableCell align="right">{product.stock}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "inline-flex", gap: 1 }}>
                        <Button size="small" variant="outlined" onClick={() => startEdit(product)}>
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          onClick={() => removeProduct(productId)}
                        >
                          Delete
                        </Button>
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

export default AdminProducts;
