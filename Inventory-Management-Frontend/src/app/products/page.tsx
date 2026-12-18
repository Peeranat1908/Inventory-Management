"use client";

import {
  useEffect,
  useMemo,
  useState,
  useLayoutEffect,
  type ReactNode,
} from "react";
import {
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
      <div className="divide-y divide-zinc-100">
        {skeletonRowKeys.map((rowKey) => (
          <div
            key={rowKey}
            className="grid grid-cols-7 gap-4 px-5 py-3.5 animate-pulse"
          >
            {skeletonCellKeys.map((cellKey) => (
              <div key={cellKey} className="h-4 bg-zinc-200 rounded w-3/4" />
            ))}
          </div>
        ))}
      </div>
    );
  } else if (currentProducts.length === 0) {
    listContent = (
      <div className="py-14 px-6 text-center">
        <p className="text-sm font-medium text-zinc-900">No products found</p>
        <p className="text-xs text-zinc-500 mt-1">
          {searchTerm || activeFilter === "Low Stock" || selectedCategoryId
            ? "Try adjusting your search or filter criteria."
            : "Add your first product to start tracking inventory."}
        </p>
      </div>
    );
  } else {
    listContent = (
      <>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 border-y border-zinc-200 text-zinc-500 text-left text-[11px] font-medium uppercase tracking-wider">
                <th className="py-2.5 px-5">Product</th>
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Stock</th>
                <th className="py-2.5 px-4">Price</th>
                <th className="py-2.5 px-4">Supplier</th>
                <th className="py-2.5 px-5 text-right">Actions</th>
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

        <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-200 bg-zinc-50/50">
          <p className="text-xs text-zinc-500 font-mono-num">
            {indexOfFirstProduct + 1}–
            {Math.min(indexOfLastProduct, filteredProducts.length)} of{" "}
            {filteredProducts.length}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-zinc-200 rounded-md bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 transition cursor-pointer"
              disabled={pageNumber === 1}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="text-xs text-zinc-600 px-2 font-mono-num">
              {pageNumber} / {totalPages}
            </span>
            <button
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-zinc-200 rounded-md bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 transition cursor-pointer"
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
      subtitle="Products & stock levels"
      currentPage="/products"
      ariaBusy={loading}
    >
      <div className="space-y-5">
        {/* KPI Strip */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-lg p-5 border border-zinc-200 h-24"
              >
                <div className="h-3 bg-zinc-200 rounded w-24 mb-3" />
                <div className="h-6 bg-zinc-200 rounded w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-5 border border-zinc-200">
              <p className="text-xs font-medium text-zinc-500">Total products</p>
              <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
                {stats.totalProducts.toLocaleString()}
              </p>
            </div>
            <div className="bg-white rounded-lg p-5 border border-zinc-200">
              <p className="text-xs font-medium text-zinc-500">
                Low stock (&lt; 50 units)
              </p>
              <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
                {stats.lowStockCount.toLocaleString()}
              </p>
            </div>
            <div className="bg-white rounded-lg p-5 border border-zinc-200">
              <p className="text-xs font-medium text-zinc-500">
                Total inventory value
              </p>
              <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
                {formatCurrency(stats.totalValue)}
              </p>
            </div>
          </div>
        )}

        {/* Table Card */}
        <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
          <div className="p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Filter Tabs */}
            <div className="inline-flex items-center rounded-md bg-zinc-100 p-0.5 self-start">
              <button
                onClick={() => setActiveFilter("All Products")}
                className={`px-3 py-1 rounded text-xs font-medium transition cursor-pointer ${
                  activeFilter === "All Products"
                    ? "bg-white text-zinc-950 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
                aria-pressed={activeFilter === "All Products"}
              >
                All Products
              </button>
              <button
                onClick={() => setActiveFilter("Low Stock")}
                className={`px-3 py-1 rounded text-xs font-medium transition cursor-pointer ${
                  activeFilter === "Low Stock"
                    ? "bg-white text-zinc-950 shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
                aria-pressed={activeFilter === "Low Stock"}
              >
                Low Stock
              </button>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial sm:w-56">
                <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search products"
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-zinc-200 rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
                />
              </div>

              <button
                onClick={() => setShowFilterModal(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-md transition cursor-pointer ${
                  selectedCategoryId
                    ? "bg-[#eef5fa] border-[#c5ddf0] text-[#235a85]"
                    : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                }`}
                title="Filter by category"
              >
                <Filter className="h-3.5 w-3.5" />
                <span>
                  {selectedCategoryId
                    ? categoryNameById[selectedCategoryId] || "Category"
                    : "Category"}
                </span>
              </button>

              <ProductExportButton
                products={filteredProducts}
                categoryNameById={categoryNameById}
                supplierNameById={supplierNameById}
              />

              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 bg-[#337bb3] hover:bg-[#296594] text-white text-xs font-medium px-3.5 py-1.5 rounded-md transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add product</span>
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
