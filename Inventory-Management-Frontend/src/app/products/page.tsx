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
  Menu,
  X,
  AlertTriangle,
  DollarSign,
  Search,
  Plus,
  Filter,
} from "lucide-react";
import AddProductForm from "@/components/products/add-product-form";
import Sidebar from "@/components/sidebar";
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
import WelcomeUser from "@/components/welcome";
import { getSuppliers as apiGetSuppliers } from "@/api/product/suppliers";
import ProductExportButton from "@/components/products/product-export";

interface InventoryStats {
  totalProducts: number;
  lowStockCount: number;
  totalValue: number;
}

export default function InventoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage] = useState("/products");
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
    () => Array.from({ length: 8 }, () => crypto.randomUUID()),
    []
  );
  const skeletonCellKeys = useMemo(
    () => Array.from({ length: 7 }, () => crypto.randomUUID()),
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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    window.location.href = "/";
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
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const openAddModal = () => setShowModal(true);

  const openDetails = (p: Product) => {
    setSelectedProduct(p);
    setDetailsOpen(true);
  };

  let listContent: ReactNode;
  if (loading) {
    listContent = (
      <div className="divide-y">
        {skeletonRowKeys.map((rowKey) => (
          <div
            key={rowKey}
            className="grid grid-cols-7 gap-4 p-4 animate-pulse"
          >
            {skeletonCellKeys.map((cellKey) => (
              <div key={cellKey} className="h-4 bg-gray-200 rounded w-3/4" />
            ))}
          </div>
        ))}
      </div>
    );
  } else if (currentProducts.length === 0) {
    listContent = (
      <div className="p-8 text-center">
        <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No products found
        </h3>
        <p className="text-gray-600 mb-4">
          {searchTerm || activeFilter === "Low Stock"
            ? "No products match your current filters."
            : "Start by adding products to your inventory."}
        </p>
      </div>
    );
  } else {
    listContent = (
      <>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-700 text-left">
                <th className="py-3 px-4 font-medium">Product</th>
                <th className="py-3 px-4 font-medium">Product ID</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Quantity</th>
                <th className="py-3 px-4 font-medium">Price</th>
                <th className="py-3 px-4 font-medium">Supplier</th>
                <th className="py-3 px-4 font-medium">Actions</th>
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

        <div className="flex justify-between items-center mt-4">
          <button
            className="px-4 py-2 border rounded bg-gray-100 text-gray-700 disabled:opacity-50"
            disabled={pageNumber === 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span className="text-gray-500 text-sm">
            Page {pageNumber} of {totalPages}
          </span>
          <button
            className="px-4 py-2 border rounded bg-gray-100 text-gray-700 disabled:opacity-50"
            disabled={pageNumber === totalPages}
            onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <Sidebar currentPage={currentPage} onLogout={handleLogout} />
          </div>
        </div>
      )}

      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <Sidebar currentPage={currentPage} onLogout={handleLogout} />
        </div>
      </div>

      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
          <button
            type="button"
            className="px-4 border-r border-gray-200 text-gray-500 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between items-center">
            <div className="flex-1 flex">
              <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
                <Package className="h-8 w-8 mr-3 text-indigo-600" />
                Inventory Management
              </h1>
            </div>
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              <WelcomeUser />
            </div>
          </div>
        </div>

        <main
          className="flex-1 relative overflow-y-auto focus:outline-none"
          aria-busy={loading}
        >
          <div className="p-6 bg-gray-50">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">
                Inventory Management
              </h1>
              <p className="text-gray-600">
                Manage your product inventory and track stock levels
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-lg p-6 shadow-sm border"
                  >
                    <div className="h-4 bg-gray-200 rounded w-24 mb-3" />
                    <div className="h-8 bg-gray-200 rounded w-32" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-lg p-6 shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">
                        Total Products
                      </p>
                      <p className="text-3xl font-bold text-gray-900 mt-1">
                        {stats.totalProducts}
                      </p>
                    </div>
                    <Package className="h-12 w-12 text-blue-600" />
                  </div>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">
                        Low Stock
                      </p>
                      <p className="text-3xl font-bold text-gray-900 mt-1">
                        {stats.lowStockCount}
                      </p>
                    </div>
                    <AlertTriangle className="h-12 w-12 text-orange-600" />
                  </div>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-sm border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">
                        Total Value
                      </p>
                      <p className="text-3xl font-bold text-gray-900 mt-1">
                        {stats.totalValue.toLocaleString()}
                      </p>
                    </div>
                    <DollarSign className="h-12 w-12 text-green-600" />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4 mb-6">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveFilter("All Products")}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    activeFilter === "All Products"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  aria-pressed={activeFilter === "All Products"}
                >
                  All Products
                </button>
                <button
                  onClick={() => setActiveFilter("Low Stock")}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    activeFilter === "Low Stock"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  aria-pressed={activeFilter === "Low Stock"}
                >
                  Low Stock
                </button>
              </div>

              <div className="bg-white rounded-xl border shadow-sm p-6">
                {/* Title + Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Products</h2>

                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search products"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <button
                      onClick={openAddModal}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Product
                    </button>

                    <button
                      onClick={() => setShowFilterModal(true)}
                      className="px-4 py-2 border rounded-md flex items-center text-gray-700 hover:bg-gray-100"
                      title="Filter by category"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </button>

                    <ProductExportButton
                      products={filteredProducts}
                      categoryNameById={categoryNameById}
                      supplierNameById={supplierNameById}
                    />
                  </div>
                </div>

                {listContent}
              </div>
            </div>
          </div>
        </main>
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
    </div>
  );
}
