import { useEffect, useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import demoProducts from "./demoProducts";

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Boxes,
   BarChart3,
  Settings,
  User,
  MessageSquare,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  Menu,
  Pencil,
  Trash2,
  Filter,
  LogOut,
} from "lucide-react";

import "./App.css";

function App() {
    // Authentication States
  const [token, setToken] = useState(
    localStorage.getItem("katalyvo_token")
  );

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("katalyvo_user")) || null;
    } catch {
      return null;
    }
  });

   // Guest Mode
  const [isGuest, setIsGuest] = useState(false);

  const [authPage, setAuthPage] = useState("login");
  const [authChecking, setAuthChecking] = useState(true);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [showForm, setShowForm] = useState(false);
const [editingProduct, setEditingProduct] = useState(null);
const [activePage, setActivePage] = useState("Dashboard");
const [showSidebar, setShowSidebar] = useState(false);

// Feedback States
const [feedbackName, setFeedbackName] = useState("");
const [feedbackRating, setFeedbackRating] = useState(0);
const [feedbackMessage, setFeedbackMessage] = useState("");
const [feedbackStatus, setFeedbackStatus] = useState("");
const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
// Notification Panel
const [showNotifications, setShowNotifications] = useState(false);
const handlePageChange = (page) => {
  setActivePage(page);
  setShowSidebar(false);
};
const [searchTerm, setSearchTerm] = useState("");
const [selectedCategory, setSelectedCategory] = useState("All");
const [sortOrder, setSortOrder] = useState("newest");
const [profileSaving, setProfileSaving] = useState(false);
const [profile, setProfile] = useState(() => {
  try {
    const savedProfile = localStorage.getItem("katalyvo_profile");

    return savedProfile
      ? JSON.parse(savedProfile)
      : {
          fullName: "",
          email: "",
          role: "Administrator",
          photo: "",
        };
  } catch {
    return {
      fullName: "",
      email: "",
      role: "Administrator",
      photo: "",
    };
  }
});

const [formData, setFormData] = useState({
  name: "",
  description: "",
  price: "",
  category: "",
  brand: "",
  stock: "",
});

  // Verify logged-in user
  useEffect(() => {
    const verifyUser = async () => {
      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const response = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Session expired");
        }

        setCurrentUser(data.user);
        localStorage.setItem(
          "katalyvo_user",
          JSON.stringify(data.user)
        );
        setProfile((prev) => ({
  ...prev,
  fullName: data.user.fullName || "",
  email: data.user.email || "",
  role: data.user.role || "Administrator",
}));
      } catch (error) {
        localStorage.removeItem("katalyvo_token");
        localStorage.removeItem("katalyvo_user");
        setToken(null);
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    verifyUser();
  }, [token]);

    // Handle successful login or registration
  const handleAuthSuccess = (receivedToken, user) => {
    localStorage.setItem("katalyvo_token", receivedToken);
    localStorage.setItem("katalyvo_user", JSON.stringify(user));

    setToken(receivedToken);
    setCurrentUser(user);
    setActivePage("Dashboard");
setShowSidebar(false);

    setProfile({
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      photo: "",
    });
  };
 // Handle Guest Access
const handleGuestAccess = () => {
  localStorage.removeItem("katalyvo_token");
  localStorage.removeItem("katalyvo_user");

  setIsGuest(true);
  setToken(null);
  setCurrentUser(null);
  setProducts([]);

  setActivePage("Dashboard");
  setAuthPage("login");
  setShowSidebar(false);
  setShowNotifications(false);
  setShowForm(false);
  setEditingProduct(null);

  setSearchTerm("");
  setSelectedCategory("All");
  setSortOrder("newest");

  setError("");
  setLoading(false);

  // Send Guest Visit Email Notification
  fetch("/api/notifications/guest-visit", {
    method: "POST",
  }).catch((error) => {
    console.error("Guest notification request failed:", error);
  });
};

// Handle Exit Guest Mode
const handleExitGuest = () => {
  setIsGuest(false);
  setToken(null);
  setCurrentUser(null);
  setProducts([]);

  setActivePage("Dashboard");
  setAuthPage("login");
  setShowSidebar(false);
  setShowNotifications(false);
  setShowForm(false);
  setEditingProduct(null);

  setSearchTerm("");
  setSelectedCategory("All");
  setSortOrder("newest");

  setError("");
  setLoading(false);
};

  // Handle logout
const handleLogout = () => {
  localStorage.removeItem("katalyvo_token");
  localStorage.removeItem("katalyvo_user");

  setIsGuest(false);
  setToken(null);
  setCurrentUser(null);
  setProducts([]);
  setShowSidebar(false);
  setAuthPage("login");
};

 // Fetch products from backend
useEffect(() => {
  // Guest Mode: Load separate demo products
  if (isGuest) {
    setProducts(demoProducts);
    setError("");
    setLoading(false);
    return;
  }

  // Wait until login session is verified
  if (authChecking) {
    return;
  }

  // No logged-in user
  if (!token) {
    setProducts([]);
    setError("");
    setLoading(false);
    return;
  }

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch products");
      }

      setProducts(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchProducts();
}, [isGuest, token, authChecking]);

// Save profile details in browser storage
useEffect(() => {
  localStorage.setItem("katalyvo_profile", JSON.stringify(profile));
}, [profile]);

// Save Profile Details to MongoDB
const handleProfileUpdate = async () => {
  if (isGuest || !token) return;
  setProfileSaving(true);

  try {
    const response = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fullName: profile.fullName,
        email: profile.email,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to update profile");
    }

    setProfile((prev) => ({
      ...prev,
      fullName: result.user.fullName,
      email: result.user.email,
      role: result.user.role,
    }));

    setCurrentUser(result.user);

    localStorage.setItem(
      "katalyvo_user",
      JSON.stringify(result.user)
    );

    } catch (err) {
    alert(err.message);
  } finally {
    setProfileSaving(false);
  }
};

  // Calculate dashboard statistics
  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const totalCategories = new Set(
    products.map((product) => product.category)
  ).size;

  const outOfStock = products.filter(
    (product) => product.stock === 0
  ).length;

 // Close Add / Edit Product Form
const handleCloseForm = () => {
  setShowForm(false);
  setEditingProduct(null);

  setFormData({
    name: "",
    description: "",
    price: "",
    category: "",
    brand: "",
    stock: "",
  });
};

// Add new product to database
const handleAddNew = () => {
  if (isGuest || !token) return;
  setEditingProduct(null);

  setFormData({
    name: "",
    description: "",
    price: "",
    category: "",
    brand: "",
    stock: "",
  });

  

  setShowForm(true);
};
  const handleEdit = (product) => {
    if (isGuest || !token) return;
  setEditingProduct(product);

  setFormData({
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    brand: product.brand || "",
    stock: product.stock,
  });

  setShowForm(true);
};
const handleDelete = async (id) => {
  if (isGuest || !token) return;

  const confirmDelete = window.confirm(
    "Are you sure you want to delete this product?"
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(`/api/products/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to delete product");
    }

    setProducts((prevProducts) =>
      prevProducts.filter((product) => product._id !== id)
    );

  } catch (err) {
    alert(err.message);
  }
};

const handleSubmit = async (e) => {
  if (isGuest || !token) return;
  e.preventDefault();

  try {
    const isEditing = Boolean(editingProduct);

    const response = await fetch(
      isEditing
        ? `/api/products/${editingProduct._id}`
        : "/api/products",
      {
        method: isEditing ? "PUT" : "POST",
       headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
 },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          stock: Number(formData.stock),
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to save product");
    }

    if (isEditing) {
      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product._id === result.data._id ? result.data : product
        )
      );
    } else {
      setProducts((prevProducts) => [...prevProducts, result.data]);
    }

    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      brand: "",
      stock: "",
    });

    setEditingProduct(null);
    setShowForm(false);
    setError("");


  } catch (err) {
    setError(err.message);
    
  }
};

// Submit Feedback
const handleFeedbackSubmit = async (e) => {
  e.preventDefault();

  setFeedbackStatus("");

  if (
  feedbackName.trim().length < 2 ||
  feedbackName.trim().length > 50 ||
  !Number.isInteger(feedbackRating) ||
  feedbackRating < 1 ||
  feedbackRating > 5 ||
  feedbackMessage.trim().length < 5 ||
  feedbackMessage.trim().length > 1000
) {
  setFeedbackStatus("Please check your name, rating, and feedback details.");
  return;
}

  try {
    setFeedbackSubmitting(true);

    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: feedbackName.trim(),
        rating: feedbackRating,
        message: feedbackMessage.trim(),
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to submit feedback");
    }

    setFeedbackStatus("Thank you! Your feedback has been submitted successfully.");
    setFeedbackName("");
    setFeedbackRating(0);
    setFeedbackMessage("");

  } catch (error) {
    setFeedbackStatus(error.message || "Unable to submit feedback. Please try again.");
  } finally {
    setFeedbackSubmitting(false);
  }
};

// Get unique product categories
const uniqueCategories = [
  ...new Set(products.map((product) => product.category)),
];

const categories = ["All", ...uniqueCategories];

// Search and filter products
const filteredProducts = products
  .filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.brand || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  })
  .sort((a, b) => {
    if (sortOrder === "name") {
      return a.name.localeCompare(b.name);
    }

    if (sortOrder === "price-low") {
      return a.price - b.price;
    }

    if (sortOrder === "price-high") {
      return b.price - a.price;
    }

    if (sortOrder === "stock-low") {
      return a.stock - b.stock;
    }

    if (sortOrder === "stock-high") {
      return b.stock - a.stock;
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });

    // Check authentication before showing the dashboard
  if (authChecking) {
    return (
      <div className="auth-page">
        <h2>Checking your session...</h2>
      </div>
    );
  }

  // Show Login or Register page when user is not logged in
 if ((!token || !currentUser) && !isGuest) {
    return authPage === "login" ? (
      <Login
        onLogin={handleAuthSuccess}
        onShowRegister={() => setAuthPage("register")}
         onGuestAccess={handleGuestAccess}
      />
    ) : (
      <Register
        onRegister={handleAuthSuccess}
        onShowLogin={() => setAuthPage("login")}
      />
    );
  }

  return (
    <div className="app-container">

      {/* Sidebar */}
      
      {showSidebar && (
  <div
    className="sidebar-overlay"
    onClick={() => setShowSidebar(false)}
  ></div>
)}
<aside className={`sidebar ${showSidebar ? "sidebar-open" : ""}`}>
        <div className="logo">
          <div className="logo-icon">K</div>
          <h2>KATALYVO</h2>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="sidebar-menu">
  <a
    className={`menu-item ${activePage === "Dashboard" ? "active" : ""}`}
    onClick={() => handlePageChange("Dashboard")}
  >
    <LayoutDashboard size={20} />
    Dashboard
  </a>

  <a
    className={`menu-item ${activePage === "Products" ? "active" : ""}`}
   onClick={() => handlePageChange("Products")}
  >
    <Package size={20} />
    Products
  </a>

  <a
    className={`menu-item ${activePage === "Inventory" ? "active" : ""}`}
    onClick={() => handlePageChange("Inventory")}
  >
    <Boxes size={20} />
    Inventory
  </a>

  <a
    className={`menu-item ${activePage === "Categories" ? "active" : ""}`}
    onClick={() => handlePageChange("Categories")}
  >
    <ShoppingCart size={20} />
    Categories
  </a>

  <a
    className={`menu-item ${activePage === "Reports" ? "active" : ""}`}
    onClick={() => handlePageChange("Reports")}
  >
    <BarChart3 size={20} />
    Reports
  </a>
  <a
  className={`menu-item ${activePage === "Feedback" ? "active" : ""}`}
  onClick={() => handlePageChange("Feedback")}
>
  <MessageSquare size={20} />
  Feedback
</a>
</nav>

        <div className="sidebar-bottom">
  <a
    className={`menu-item ${activePage === "Profile" ? "active" : ""}`}
    onClick={() => handlePageChange("Profile")}
  >
    <User size={20} />
    Profile
  </a>

  <a
    className={`menu-item ${activePage === "Settings" ? "active" : ""}`}
    onClick={() => handlePageChange("Settings")}
  >
    <Settings size={20} />
    Settings
  </a>
    {isGuest ? (
  <button
    className="menu-item"
    onClick={handleExitGuest}
    style={{
      width: "100%",
      border: "none",
      background: "transparent",
      cursor: "pointer",
      textAlign: "left",
    }}
  >
    <LogOut size={20} />
    Exit Guest Mode
  </button>
) : (
  <button
    className="menu-item"
    onClick={handleLogout}
    style={{
      width: "100%",
      border: "none",
      background: "transparent",
      cursor: "pointer",
      textAlign: "left",
    }}
  >
    <LogOut size={20} />
    Logout
  </button>
)}
</div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">
          <button
  className="mobile-menu"
  onClick={() => setShowSidebar(!showSidebar)}
>
  <Menu size={22} />
</button>

          <div className="search-box">
  <Search size={19} />
  <input
    type="text"
    placeholder="Search anything..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        setActivePage("Products");
        setShowSidebar(false);
      }
    }}
  />
</div>

          <div className="topbar-right">
            <button
  className="notification-button"
  onClick={() => setShowNotifications(!showNotifications)}
  title="Notifications"
>
  <Bell size={20} />

  {products.filter((product) => product.stock <= 10).length > 0 && (
    <span className="notification-badge">
      {products.filter((product) => product.stock <= 10).length}
    </span>
  )}
</button>

            <div className="profile">
  <div className="profile-avatar">
    {isGuest
      ? "G"
      : profile.fullName
      ? profile.fullName.charAt(0).toUpperCase()
      : "U"}
  </div>

  <div>
    <h4>{isGuest ? "Guest Visitor" : profile.fullName || "User"}</h4>
    <span>{isGuest ? "Demo Mode" : profile.role}</span>
  </div>
</div>
          </div>
                </header>
                {/* Notification Panel */}
{showNotifications && (
  <div className="notification-panel">
    <div className="notification-header">
      <div>
        <h3>Notifications</h3>
<p>
  {isGuest
    ? "Demo Mode — Sample Inventory Alerts"
    : "Inventory alerts and updates"}
</p>
      </div>

      <button
        onClick={() => setShowNotifications(false)}
        className="notification-close"
      >
        ×
      </button>
    </div>

    {products.filter(
      (product) => product.stock <= 10
    ).length === 0 ? (
      <div className="notification-empty">
        <Bell size={28} />
        <p>You're all caught up!</p>
        <span>No inventory alerts right now.</span>
      </div>
    ) : (
      products
        .filter((product) => product.stock <= 10)
        .map((product) => (
          <div className="notification-item" key={product._id}>
            <div className="notification-icon">
              <Bell size={18} />
            </div>

            <div>
              <strong>
                {product.stock === 0
                  ? "Out of Stock"
                  : "Low Stock Alert"}
              </strong>

              <p>{product.name}</p>

              <span>
                {product.stock === 0
                  ? "This product is currently unavailable."
                  : `Only ${product.stock} units remaining.`}
              </span>
            </div>
          </div>
        ))
    )}
  </div>
)}

        {/* Guest Demo Mode Banner */}
        {isGuest && (
          <div className="demo-mode-banner">
            <strong>DEMO MODE — SAMPLE DATA</strong>
            <span>
              You are exploring KATALYVO with sample data.
              This is not real inventory information.
            </span>
          </div>
        )}

        {/* Dashboard */}
        
       {/* Main Page Content */}
<section className="dashboard">

  {activePage === "Dashboard" && (
    <>
          <div className="welcome-section">
            <div>
              <p className="welcome-label">OVERVIEW</p>
              <h1>Welcome to KATALYVO ✨</h1>
              <p className="welcome-subtitle">
                Manage your products. Monitor your inventory. Grow your business.
              </p>
            </div>
{!isGuest && (
  <button
    className="add-product-button"
    onClick={handleAddNew}
  >
    <Plus size={18} />
    Add Product
  </button>
)}
          </div>

          {/* Statistics */}
          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Products</span>
                <Package size={22} />
              </div>
              <h2>{loading ? "..." : totalProducts}</h2>
              <p>Products in catalog</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Stock</span>
                <Boxes size={22} />
              </div>
              <h2>{loading ? "..." : totalStock}</h2>
              <p>Units available</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Categories</span>
                <ShoppingCart size={22} />
              </div>
              <h2>{loading ? "..." : totalCategories}</h2>
              <p>Product categories</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Out of Stock</span>
                <BarChart3 size={22} />
              </div>
              <h2>{loading ? "..." : outOfStock}</h2>
              <p>Products need restocking</p>
            </div>

          </div>



          {/* Recent Products */}
          <section className="products-section">

            <div className="section-heading">
              <div>
                <h2>Recent Products</h2>
                <p>Your latest products in the catalog</p>
              </div>

              <button
  className="view-all-button"
  onClick={() => handlePageChange("Products")}
>
  View All <ArrowUpRight size={17} />
</button>
            </div>

            {loading ? (
              <div className="empty-placeholder">
                <Package size={35} />
                <h3>Loading products...</h3>
              </div>
            ) : error ? (
              <div className="empty-placeholder">
                <h3>Unable to load products</h3>
                <p>{error}</p>
              </div>
            ) : products.length === 0 ? (
              <div className="empty-placeholder">
                <Package size={35} />
                <h3>No products available</h3>
                <p>Add your first product to get started.</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr>
                      <th style={{ padding: "14px" }}>Product Name</th>
                      <th style={{ padding: "14px" }}>Category</th>
                      <th style={{ padding: "14px" }}>Price</th>
                      <th style={{ padding: "14px" }}>Stock</th>
                      <th style={{ padding: "14px" }}>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => (
                      <tr key={product._id}>
                        <td style={{ padding: "14px" }}>
                          <strong>{product.name}</strong>
                          <br />
                          <small>{product.brand || "No brand"}</small>
                        </td>

                        <td style={{ padding: "14px" }}>
                          {product.category}
                        </td>

                        <td style={{ padding: "14px" }}>
                          ₹{product.price.toLocaleString("en-IN")}
                        </td>

                        <td style={{ padding: "14px" }}>
                          {product.stock}
                        </td>

                        <td style={{ padding: "14px" }}>
                          {product.stock === 0
  ? "Out of Stock"
  : product.stock <= 10
  ? "Low Stock"
  : "In Stock"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </section>
    </>
  )}

  {activePage === "Products" && (
    <div className="products-page">
      <div>
        <p className="welcome-label">CATALOG MANAGEMENT</p>
        <h1>Products</h1>
        <p className="welcome-subtitle">
          Manage and organize all your products in one place.
        </p>
      </div>
      <div className="products-section">
  <div className="section-heading">
    <div>
      <h2>All Products</h2>
      <p>View and manage your complete product catalog.</p>
    </div>

    {!isGuest && (
  <button
    className="add-product-button"
    onClick={handleAddNew}
  >
    <Plus size={19} />
    Add Product
  </button>
)}
  </div>
{/* Search and Filters */}
<div className="product-filters">

  <div className="search-box">
    <Search size={18} />
    <input
      type="text"
      placeholder="Search products..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  </div>

  <select
    value={selectedCategory}
    onChange={(e) => setSelectedCategory(e.target.value)}
  >
    {categories.map((category) => (
      <option key={category} value={category}>
        {category === "All" ? "All Categories" : category}
      </option>
    ))}
  </select>

  <select
    value={sortOrder}
    onChange={(e) => setSortOrder(e.target.value)}
  >
    <option value="newest">Newest First</option>
    <option value="name">Name (A-Z)</option>
    <option value="price-low">Price (Low to High)</option>
    <option value="price-high">Price (High to Low)</option>
    <option value="stock-low">Stock (Low to High)</option>
    <option value="stock-high">Stock (High to Low)</option>
  </select>

</div>

  {loading ? (
    <p>Loading products...</p>
  ) : (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", textAlign: "left" }}>
        <thead>
          <tr>
            <th>Product Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
         {filteredProducts.map((product) => (
            <tr key={product._id}>
              <td>
                <strong>{product.name}</strong>
                <br />
                <small>{product.brand || "No brand"}</small>
              </td>
              <td>{product.category}</td>
              <td>₹{product.price.toLocaleString("en-IN")}</td>
              <td>{product.stock}</td>
              <td>
                {product.stock === 0
  ? "Out of Stock"
  : product.stock <= 10
  ? "Low Stock"
  : "In Stock"}
              </td>
              <td>
  {!isGuest && (
    <div className="action-buttons">
      <button
        className="edit-button"
        onClick={() => handleEdit(product)}
        title="Edit Product"
      >
        <Pencil size={17} />
      </button>

      <button
        className="delete-button"
        onClick={() => handleDelete(product._id)}
        title="Delete Product"
      >
        <Trash2 size={17} />
      </button>
    </div>
  )}
</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
    </div>
  )}

  {activePage === "Inventory" && (
    <div className="products-page">
      <div>
        <p className="welcome-label">STOCK MANAGEMENT</p>
        <h1>Inventory</h1>
        <p className="welcome-subtitle">
          Track stock levels and monitor product availability.
        </p>
      </div>
            <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Stock Units</span>
            <Boxes size={22} />
          </div>
          <h2>{totalStock}</h2>
          <p>Units across all products</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>In Stock</span>
            <Package size={22} />
          </div>
          <h2>
            {products.filter((product) => product.stock > 10).length}
          </h2>
          <p>Products with healthy stock</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Low Stock</span>
            <Filter size={22} />
          </div>
          <h2>
            {products.filter(
              (product) => product.stock > 0 && product.stock <= 10
            ).length}
          </h2>
          <p>Products needing attention</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Out of Stock</span>
            <BarChart3 size={22} />
          </div>
          <h2>{outOfStock}</h2>
          <p>Products unavailable</p>
        </div>

      </div>
            <div className="products-section">
        <div className="section-heading">
          <div>
            <h2>Stock Overview</h2>
            <p>Monitor and manage product stock levels.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading inventory...</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", textAlign: "left" }}>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Stock Quantity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <strong>{product.name}</strong>
                      <br />
                      <small>{product.brand || "No brand"}</small>
                    </td>
                    <td>{product.category}</td>
                    <td>{product.stock} units</td>
                    <td>
                      {product.stock === 0
                        ? "Out of Stock"
                        : product.stock <= 10
                        ? "Low Stock"
                        : "In Stock"}
                    </td>
                   <td>
  {!isGuest && (
    <div className="action-buttons">
      <button
        className="edit-button"
        onClick={() => handleEdit(product)}
        title="Update Stock"
      >
        <Pencil size={17} />
      </button>
    </div>
  )}
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )}

{/* Categories Page */}
{activePage === "Categories" && (
  <div className="products-page">
    <div>
      <p className="welcome-label">PRODUCT ORGANIZATION</p>
      <h1>Categories</h1>
      <p className="welcome-subtitle">
        Organize and monitor products by their categories.
      </p>
    </div>

    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-top">
          <span>Total Categories</span>
          <Boxes size={22} />
        </div>
        <h2>{uniqueCategories.length}</h2>
        <p>Available product categories</p>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <span>Total Products</span>
          <Package size={22} />
        </div>
        <h2>{products.length}</h2>
        <p>Products across all categories</p>
      </div>
    </div>

    <div className="products-section">
      <div className="section-heading">
        <div>
          <h2>Category Overview</h2>
          <p>View products and stock available in each category.</p>
        </div>
      </div>

      {categories.length === 0 ? (
        <p>No categories available.</p>
      ) : (
       <div className="reports-table-wrapper">
         <table className="reports-category-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Total Products</th>
                <th>Total Stock</th>
                <th>Product Names</th>
              </tr>
            </thead>

            <tbody>
              {categories.filter((category) => category !== "All").map((category) => {
                const categoryProducts = products.filter(
                  (product) => product.category === category
                );

                const categoryStock = categoryProducts.reduce(
                  (total, product) => total + Number(product.stock),
                  0
                );

                return (
                  <tr key={category}>
                    <td><strong>{category}</strong></td>
                    <td>{categoryProducts.length}</td>
                    <td>{categoryStock} units</td>
                    <td>
                      {categoryProducts
                        .map((product) => product.name)
                        .join(", ")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
)}

{/* Reports Page */}
{activePage === "Reports" && (
  <div className="products-page">
    <div>
      <p className="welcome-label">BUSINESS ANALYTICS</p>
      <h1>Reports & Analytics</h1>
      <p className="welcome-subtitle">
        Track your product performance and inventory insights.
      </p>
    </div>

    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-top">
          <span>Total Products</span>
          <Package size={22} />
        </div>
        <h2>{totalProducts}</h2>
        <p>Products in catalog</p>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <span>Total Stock</span>
          <Boxes size={22} />
        </div>
        <h2>{totalStock}</h2>
        <p>Units available in inventory</p>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <span>Inventory Value</span>
          <BarChart3 size={22} />
        </div>
        <h2>
          ₹{products
            .reduce(
              (total, product) =>
                total + Number(product.price) * Number(product.stock),
              0
            )
            .toLocaleString("en-IN")}
        </h2>
        <p>Estimated stock value</p>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <span>Out of Stock</span>
          <Filter size={22} />
        </div>
        <h2>{outOfStock}</h2>
        <p>Products unavailable</p>
      </div>
    </div>

    <div className="products-section">
      <div className="section-heading">
        <div>
          <h2>Category-wise Report</h2>
          <p>Product and stock distribution by category.</p>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", textAlign: "left" }}>
          <thead>
            <tr>
              <th>Category</th>
              <th>Products</th>
              <th>Total Stock</th>
              <th>Inventory Value</th>
            </tr>
          </thead>

          <tbody>
            {categories.filter((category) => category !== "All").map((category) => {
              const categoryProducts = products.filter(
                (product) => product.category === category
              );

              const categoryStock = categoryProducts.reduce(
                (total, product) => total + Number(product.stock),
                0
              );

              const categoryValue = categoryProducts.reduce(
                (total, product) =>
                  total + Number(product.price) * Number(product.stock),
                0
              );

              return (
                <tr key={category}>
                  <td><strong>{category}</strong></td>
                  <td>{categoryProducts.length}</td>
                  <td>{categoryStock} units</td>
                  <td>₹{categoryValue.toLocaleString("en-IN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>

    <div className="products-section">
      <div className="section-heading">
        <div>
          <h2>Low Stock Alerts</h2>
          <p>Products that need restocking attention.</p>
        </div>
      </div>

      {products.filter(
        (product) => product.stock > 0 && product.stock <= 10
      ).length === 0 ? (
        <p>No low stock products right now.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", textAlign: "left" }}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Available Stock</th>
              </tr>
            </thead>

            <tbody>
              {products
                .filter(
                  (product) => product.stock > 0 && product.stock <= 10
                )
                .map((product) => (
                  <tr key={product._id}>
                    <td><strong>{product.name}</strong></td>
                    <td>{product.category}</td>
                    <td>{product.stock} units</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
)}

{/* Feedback Page */}
{activePage === "Feedback" && (
  <div className="feedback-page">
    <div className="page-header">
      <div>
        <h2>Share Your Feedback</h2>
        <p>We'd love to hear your thoughts and suggestions.</p>
      </div>
    </div>

    <div className="feedback-card">
      <form onSubmit={handleFeedbackSubmit}>
        <div className="form-group">
          <label>Your Name</label>
     <input
  type="text"
  placeholder="Enter your name"
  value={feedbackName}
  onChange={(e) => setFeedbackName(e.target.value)}
  minLength={2}
  maxLength={50}
  required
/>
        </div>

        <div className="form-group">
          <label>Your Rating</label>
         <div className="feedback-stars" role="group" aria-label="Your Rating" aria-required="true">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={star <= feedbackRating ? "selected" : ""}
                onClick={() => setFeedbackRating(star)}
                aria-label={`Rate ${star} out of 5`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Your Feedback</label>
          <textarea
            placeholder="Share your experience or suggestions..."
            value={feedbackMessage}
            onChange={(e) => setFeedbackMessage(e.target.value)}
            rows={5}
            minLength={5}
            maxLength={1000}
            required
          />
        </div>

        {feedbackStatus && (
          <p
            className={`feedback-status ${
              feedbackStatus.startsWith("Thank you") ? "success" : "error"
            }`}
          >
            {feedbackStatus}
          </p>
        )}

        <button
          type="submit"
          className="feedback-submit-btn"
          disabled={feedbackSubmitting}
        >
          {feedbackSubmitting ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
    </div>
  </div>
)}

{/* Profile Page */}
{activePage === "Profile" && (
  <div className="products-page">
    <div>
      <p className="welcome-label">PERSONAL INFORMATION</p>
      <h1>My Profile</h1>
      <p className="welcome-subtitle">
        {isGuest
          ? "You are exploring the KATALYVO demo profile."
          : "Manage your personal details and account information."}
      </p>
    </div>

    <div className="products-section">
      <div className="section-heading">
        <div>
          <h2>Profile Details</h2>
          <p>
            {isGuest
              ? "Demo profile information."
              : "Update your information below."}
          </p>
        </div>
      </div>

      <div className="profile-form">
        <div className="profile-large-avatar">
          {isGuest
            ? "G"
            : profile.fullName
            ? profile.fullName.charAt(0).toUpperCase()
            : "U"}
        </div>

        <label>Full Name</label>
        <input
          type="text"
          placeholder="Enter your full name"
          value={isGuest ? "Guest Visitor" : profile.fullName}
          onChange={(e) =>
            setProfile({ ...profile, fullName: e.target.value })
          }
          readOnly={isGuest}
        />

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={isGuest ? "demo@katalyvo.com" : profile.email}
          onChange={(e) =>
            setProfile({ ...profile, email: e.target.value })
          }
          readOnly={isGuest}
        />

        <label>Role</label>
        <input
          type="text"
          value={isGuest ? "Guest Visitor" : profile.role}
          readOnly
        />

        <p className="profile-save-note">
          {isGuest
            ? "You are viewing a demo profile. Personal account details are not available in Guest Mode."
            : "Edit your details and click Save Changes to update your profile."}
        </p>
        {!isGuest && (
  <button
  type="button"
  className="add-product-button"
  onClick={handleProfileUpdate}
  disabled={profileSaving}
>
  {profileSaving ? "Saving..." : "Save Changes"}
</button>
)}
      </div>
    </div>
  </div>
)}

{/* Settings Page */}
{activePage === "Settings" && (
  <div className="products-page">
    <div>
      <p className="welcome-label">SYSTEM CONFIGURATION</p>
      <h1>Settings</h1>
      <p className="welcome-subtitle">
        Application information and system status.
      </p>
    </div>

    <div className="products-section">
      <div className="section-heading">
        <div>
          <h2>Application Information</h2>
          <p>Basic details about your inventory management system.</p>
        </div>
      </div>

      <div className="settings-list">
        <div className="settings-item">
          <div>
            <strong>Application Name</strong>
            <p>KATALYVO</p>
          </div>
          <span>Product Management</span>
        </div>

        <div className="settings-item">
          <div>
            <strong>Application Type</strong>
            <p>Product Catalog & Inventory Management</p>
          </div>
          <span>Web Application</span>
        </div>

        <div className="settings-item">
          <div>
            <strong>Frontend Technology</strong>
            <p>React.js + Vite</p>
          </div>
          <span>Frontend</span>
        </div>

        <div className="settings-item">
          <div>
            <strong>Backend Technology</strong>
            <p>Node.js + Express.js</p>
          </div>
          <span>Backend</span>
        </div>

        <div className="settings-item">
          <div>
            <strong>Database</strong>
            <p>MongoDB + Mongoose</p>
          </div>
          <span>Database</span>
        </div>
      </div>
    </div>

    <div className="products-section">
      <div className="section-heading">
        <div>
          <h2>System Status</h2>
          <p>Current application service information.</p>
        </div>
      </div>

      <div className="settings-list">
        <div className="settings-item">
          <div>
            <strong>Frontend</strong>
            <p>React application is running.</p>
          </div>
          <span className="status-active">Active</span>
        </div>

        <div className="settings-item">
          <div>
            <strong>Backend API</strong>
            <p>Connected through the product API.</p>
          </div>
          <span className={isGuest ? "" : error ? "status-inactive" : "status-active"}>
  {isGuest
    ? "Demo Mode"
    : error
    ? "Error"
    : loading
    ? "Checking..."
    : "Connected"}
</span>
        </div>

        <div className="settings-item">
  <div>
    <strong>Product Database</strong>
    <p>
      {isGuest
        ? `Demo records loaded: ${products.length}`
        : `Product records loaded: ${products.length}`}
    </p>
  </div>

  <span className={isGuest ? "" : error ? "status-inactive" : "status-active"}>
    {isGuest
      ? "Sample Data"
      : error
      ? "Unavailable"
      : loading
      ? "Checking..."
      : "Available"}
  </span>
</div>
      </div>
    </div>

    <div className="products-section">
      <div className="section-heading">
        <div>
          <h2>Available Features</h2>
          <p>Features currently included in KATALYVO.</p>
        </div>
      </div>

      <div className="settings-list">
        {[
  "Product Management (Add, Edit & Delete)",
  "Product Search & Filtering",
  "Category Overview",
  "Inventory & Stock Monitoring",
  "Reports & Analytics",
  "REST API Integration",
  "MongoDB Database Storage",
].map((feature, index) => (
  <div className="settings-item" key={index}>
    <strong>
      {isGuest && index === 0
        ? "Product Management (Read Only)"
        : isGuest && index === 5
        ? "Demo Data Experience"
        : isGuest && index === 6
        ? "Sample Data (Local)"
        : feature}
    </strong>

    <span className="status-active">
      {isGuest && (index === 0 || index === 5 || index === 6)
        ? "Demo"
        : "Available"}
    </span>
  </div>
))}
      </div>
    </div>
  </div>
)}

  {/* Add Product Form */}
{!isGuest && showForm && (
  <div className="modal-overlay">
    <div className="modal-content">
    <div className="section-heading">
      <div>
       <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
        <p>Enter the details of your product</p>
      </div>

      <button
        className="view-all-button"
        onClick={handleCloseForm}
      >
        Close
      </button>
    </div>

    <form onSubmit={handleSubmit} className="product-form">
      <input
        type="text"
        placeholder="Product Name"
        value={formData.name}
        onChange={(e) =>
          setFormData({ ...formData, name: e.target.value })
        }
        required
      />

      <textarea
        placeholder="Product Description"
        value={formData.description}
        onChange={(e) =>
          setFormData({ ...formData, description: e.target.value })
        }
        required
      />

      <input
        type="number"
        placeholder="Price"
        min="0"
        value={formData.price}
        onChange={(e) =>
          setFormData({ ...formData, price: e.target.value })
        }
        required
      />

      <input
        type="text"
        placeholder="Category"
        value={formData.category}
        onChange={(e) =>
          setFormData({ ...formData, category: e.target.value })
        }
        required
      />

      <input
        type="text"
        placeholder="Brand"
        value={formData.brand}
        onChange={(e) =>
          setFormData({ ...formData, brand: e.target.value })
        }
      />

      <input
        type="number"
        placeholder="Stock Quantity"
        min="0"
        value={formData.stock}
        onChange={(e) =>
          setFormData({ ...formData, stock: e.target.value })
        }
        required
      />

      <button type="submit" className="add-product-button">
       <Plus size={18} />
{editingProduct ? "Update Product" : "Save Product"}
      </button>
    </form>
      </div>
  </div>
)}
        </section>
      </main>
    </div>
  );

}
export default App;