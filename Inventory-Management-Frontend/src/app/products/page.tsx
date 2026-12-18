"use client";

import {
  useEffect,
  useMemo,
  useState,
  useLayoutEffect,
  type ReactNode,
} from "react";
import {
  Package,
  AlertTriangle,
  DollarSign,
  Search,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AppShell from "@/components/app-shell";
import AddProductForm from "@/components/products/add-product-form";
import EditProductForm from "@/components/products/edit-product-form";
import CategoryFilterModal, {
  Category,
} from "@/components/products/category-filter";
import ProductDetail from "@/components/products/product-detail";
import ProductList from "@/components/products/product-list";
import type { Product } from "@/types/product";
import type { Supplier } from "@/types/supplier";
import {
  getProducts,
  deleteProduct as apiDeleteProduct,
} from "@/api/product/products";
import {
  getCategories as apiGetCategories,
  createCategory as apiCreateCategory,
  deleteCategory as apiDeleteCategory,
} from "@/api/product/categories";
import { getSuppliers as apiGetSuppliers } from "@/api/product/suppliers";
import ProductExportButton from "@/components/products/product-export";

interface InventoryStats {
  totalProducts: number;
  lowStockCount: number;
  totalValue: number;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<InventoryStats>({
    totalProducts: 0,
    lowStockCount: 0,
    totalValue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Products");
  const [pageNumber, setPageNumber] = useState(1);
  const [productsPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [showFilterModal, setShowFilterModal] = useState(false);

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const skeletonRowKeys = useMemo(
    () => Array.from({ length: 6 }, (_, i) => `row-${i}`),
    []
  );
  const skeletonCellKeys = useMemo(
    () => Array.from({ length: 7 }, (_, i) => `cell-${i}`),
    []
  );

  const categoryNameById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of categories) m[c.id] = c.name;
    return m;
  }, [categories]);

  const supplierNameById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of suppliers) m[s.id] = s.name;
    return m;
  }, [suppliers]);

  useLayoutEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.replace("/");
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    loadInventoryData();
    loadCategories();
    loadSuppliers();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, activeFilter, selectedCategoryId]);

  const loadCategories = async () => {
    try {
      const list = await apiGetCategories();
      setCategories(list);
    } catch {
      setCategories([]);
    }
  };

  const loadSuppliers = async () => {
    try {
      const list = await apiGetSuppliers();
      setSuppliers(list);
    } catch {
      setSuppliers([]);
    }
  };

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      const lowStock = data.filter((p) => (p.unit ?? 0) < 50);
      const totalValue = data.reduce(
        (sum, p) => sum + (p.price_per_unit ?? 0) * (p.unit ?? 0),
        0
      );
      setStats({
        totalProducts: data.length,
        lowStockCount: lowStock.length,
        totalValue,
      });
    } catch {
      setProducts([]);
      setStats({ totalProducts: 0, lowStockCount: 0, totalValue: 0 });
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;
    if (searchTerm) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (activeFilter === "Low Stock") {
      filtered = filtered.filter((p) => p.unit < 20);
    }
    if (selectedCategoryId) {
      filtered = filtered.filter(
        (p) => (p.category_id || "") === selectedCategoryId
      );
    }
    filtered = [...filtered].sort((a, b) => {
      const ta =
        (a.created_at && new Date(a.created_at).getTime()) ||
        (a.updated_at && new Date(a.updated_at).getTime()) ||
        0;
      const tb =
        (b.created_at && new Date(b.created_at).getTime()) ||
        (b.updated_at && new Date(b.updated_at).getTime()) ||
        0;
      return tb - ta;
    });

    setFilteredProducts(filtered);
    setPageNumber(1);
  };

  const handleCreateCategory = async (name: string) => {
    try {
      await apiCreateCategory(name);
      await loadCategories();
    } catch (e: any) {
      alert(`Create category failed: ${e?.message || e}`);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await apiDeleteCategory(id);
      if (selectedCategoryId === id) setSelectedCategoryId("");
      await loadCategories();
    } catch (e: any) {
      alert(`Delete category failed: ${e?.message || e}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const token = localStorage.getItem("token") || "";
    try {
      await apiDeleteProduct(id, token);
      await loadInventoryData();
    } catch (e: any) {
      alert(`Delete failed: ${e?.message || e}`);
    }
  };

  const openEdit = (p: Product) => {
    setSelectedProduct(p);
    setEditOpen(true);
  };

  const indexOfLastProduct = pageNumber * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / productsPerPage)
  );

  const openAddModal = () => setShowModal(true);

  const openDetails = (p: Product) => {
    setSelectedProduct(p);
    setDetailsOpen(true);
  };

  let listContent: ReactNode;
  if (loading) {
    listContent = (
      <div className="divide-y divide-slate-100">
        {skeletonRowKeys.map((rowKey) => (
          <div
            key={rowKey}
            className="grid grid-cols-7 gap-4 px-6 py-4 animate-pulse"
          >
            {skeletonCellKeys.map((cellKey) => (
              <div key={cellKey} className="h-4 bg-slate-200 rounded w-3/4" />
            ))}
          </div>
        ))}
      </div>
    );
  } else if (currentProducts.length === 0) {
    listContent = (
      <div className="py-16 px-6 text-center">
        <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <Package className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-900">
          No products found
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          {searchTerm || activeFilter === "Low Stock" || selectedCategoryId
            ? "Try adjusting your search or filter criteria."
            : "Get started by adding your first product to the inventory."}
        </p>
        {!searchTerm && activeFilter === "All Products" && !selectedCategoryId && (
          <button
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        )}
      </div>
    );
  } else {
    listContent = (
      <>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-y border-slate-100 text-slate-500 text-left text-xs font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-6">Product</th>
                <th className="py-3.5 px-4">Product ID</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Supplier</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>

            <ProductList
              products={currentProducts}
              categoryNameById={categoryNameById}
              supplierNameById={supplierNameById}
              onView={openDetails}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </table>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/40">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700 font-mono-num">
              {indexOfFirstProduct + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-700 font-mono-num">
              {Math.min(indexOfLastProduct, filteredProducts.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700 font-mono-num">
              {filteredProducts.length}
            </span>{" "}
            products
          </p>
          <div className="flex items-center gap-2">
            <button
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
              disabled={pageNumber === 1}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <span className="text-xs font-medium text-slate-600 px-2 font-mono-num">
              {pageNumber} / {totalPages}
            </span>
            <button
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
              disabled={pageNumber === totalPages}
              onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <AppShell
      title="Inventory"
      subtitle="Manage product catalog, stock levels, and categories"
      icon={<Package className="h-5 w-5" />}
      currentPage="/products"
      ariaBusy={loading}
    >
      <div className="space-y-6">
        {/* KPI Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 h-28"
              >
                <div className="h-3.5 bg-slate-200 rounded w-24 mb-4" />
                <div className="h-8 bg-slate-200 rounded w-28" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Products
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">
                  {stats.totalProducts.toLocaleString()}
                </p>
              </div>
              <div className="h-11 w-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                <Package className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Low Stock (&lt; 50)
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">
                  {stats.lowStockCount.toLocaleString()}
                </p>
              </div>
              <div className="h-11 w-11 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Inventory Value
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">
                  {formatCurrency(stats.totalValue)}
                </p>
              </div>
              <div className="h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
          </div>
        )}

        {/* Main Products Table Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Segmented Filter Pills */}
            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 self-start">
              <button
                onClick={() => setActiveFilter("All Products")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeFilter === "All Products"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                aria-pressed={activeFilter === "All Products"}
              >
                All Products
              </button>
              <button
                onClick={() => setActiveFilter("Low Stock")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeFilter === "Low Stock"
                    ? "bg-white text-amber-700 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                aria-pressed={activeFilter === "Low Stock"}
              >
                Low Stock
              </button>
            </div>

            {/* Search & Action Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search products"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
              </div>

              <button
                onClick={() => setShowFilterModal(true)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border rounded-xl transition cursor-pointer ${
                  selectedCategoryId
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
                title="Filter by category"
              >
                <Filter className="h-4 w-4" />
                <span>
                  {selectedCategoryId
                    ? categoryNameById[selectedCategoryId] || "Category"
                    : "Filter"}
                </span>
              </button>

              <ProductExportButton
                products={filteredProducts}
                categoryNameById={categoryNameById}
                supplierNameById={supplierNameById}
              />

              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs shadow-indigo-600/20 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          {listContent}
        </div>
      </div>

      <AddProductForm
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={async () => {
          await loadInventoryData();
        }}
      />
      <EditProductForm
        open={editOpen}
        product={selectedProduct}
        onClose={() => setEditOpen(false)}
        onUpdated={async () => {
          await loadInventoryData();
        }}
      />

      <CategoryFilterModal
        open={showFilterModal}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onCreateCategory={handleCreateCategory}
        onDeleteCategory={handleDeleteCategory}
        onSelect={(id) => setSelectedCategoryId(id)}
        onClose={() => setShowFilterModal(false)}
        onApply={() => setShowFilterModal(false)}
      />

      <ProductDetail
        open={detailsOpen}
        product={selectedProduct}
        onClose={() => setDetailsOpen(false)}
        categoryName={
          selectedProduct?.category_id
            ? categoryNameById[selectedProduct.category_id] || undefined
            : undefined
        }
        supplierName={
          selectedProduct?.supplier_id
            ? supplierNameById[selectedProduct.supplier_id] || undefined
            : undefined
        }
      />
    </AppShell>
  );
}
