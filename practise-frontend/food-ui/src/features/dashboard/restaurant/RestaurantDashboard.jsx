import React, { useEffect, useMemo, useState } from "react";
import "./RestaurantDashboard.css";

import RestaurantSidebar from "./components/RestaurantSidebar";
import RestaurantHeader from "./components/RestaurantHeader";
import RestaurantOverview from "./components/RestaurantOverview";
import MyRestaurantList from "./components/MyRestaurantList";
import CategoryList from "./components/CategoryList";
import MenuItemList from "./components/MenuItemList";
import OrdersList from "./components/OrdersList";
import AddEditCategoryModal from "./components/AddEditCategoryModal";
import AddEditMenuItemModal from "./components/AddEditMenuItemModal";
import HighestSellingDishChart from "./components/HighestSellingDishChart";
import EditRestaurantModal from "./components/EditRestaurantModal";
import { updateRestaurant } from "../../../api/restaurantApi";


import {
  getMyRestaurants,
  getCategories,
  getMenuItems,
  getRestaurantOrders,
  addCategory,
  updateCategory,
  deleteCategory,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../../../api/restaurantApi";

const RestaurantDashboard = () => {
  const [activeSection, setActiveSection] = useState("dashboard");

  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [restaurantOrders, setRestaurantOrders] = useState([]);

  const [loadingRestaurants, setLoadingRestaurants] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingMenuItems, setLoadingMenuItems] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [restaurantError, setRestaurantError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [menuError, setMenuError] = useState("");
  const [orderError, setOrderError] = useState("");

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryActionLoading, setCategoryActionLoading] = useState(false);

  const [showMenuItemModal, setShowMenuItemModal] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState(null);
  const [menuItemActionLoading, setMenuItemActionLoading] = useState(false);

  const [categoryFormData, setCategoryFormData] = useState({
    restaurant: "",
    name: "",
    description: "",
    is_veg: false,
    display_order: 0,
    is_active: true,
    image: null,
  });

  const [showRestaurantModal, setShowRestaurantModal] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [restaurantFormData, setRestaurantFormData] = useState({
    name: "",
    city: "",
    email: "",
    image: null,
  });
  const [restaurantActionLoading, setRestaurantActionLoading] = useState(false);

  const [menuItemFormData, setMenuItemFormData] = useState({
    restaurant: "",
    category: "",
    name: "",
    description: "",
    price: "",
    is_veg: false,
    is_available: true,
    menu_image: null,
  });

  const resetCategoryForm = () => {
    setCategoryFormData({
      restaurant: "",
      name: "",
      description: "",
      is_veg: false,
      display_order: 0,
      is_active: true,
      image: null,
    });
    setEditingCategory(null);
    setShowCategoryModal(false);
  };

  const resetMenuItemForm = () => {
    setMenuItemFormData({
      restaurant: "",
      category: "",
      name: "",
      description: "",
      price: "",
      is_veg: false,
      is_available: true,
      menu_image: null,
    });
    setEditingMenuItem(null);
    setShowMenuItemModal(false);
  };

  const fetchRestaurants = async () => {
    try {
      setLoadingRestaurants(true);
      setRestaurantError("");
      const data = await getMyRestaurants();
      setRestaurants(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch restaurants:", error);
      setRestaurantError("Failed to load restaurants");
      setRestaurants([]);
    } finally {
      setLoadingRestaurants(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      setCategoryError("");
      const data = await getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      setCategoryError("Failed to load categories");
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      setLoadingMenuItems(true);
      setMenuError("");
      const data = await getMenuItems();
      setMenuItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch menu items:", error);
      setMenuError("Failed to load menu items");
      setMenuItems([]);
    } finally {
      setLoadingMenuItems(false);
    }
  };

  const fetchRestaurantOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrderError("");
      const data = await getRestaurantOrders();
      setRestaurantOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch restaurant orders:", error);
      setOrderError("Failed to load orders");
      setRestaurantOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  


  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([
        fetchRestaurants(),
        fetchCategories(),
        fetchMenuItems(),
        fetchRestaurantOrders(),
      ]);
    };

    loadInitialData();
  }, []);

  const handleSectionChange = async (section) => {
    setActiveSection(section);

    if (section === "restaurants" && restaurants.length === 0) {
      await fetchRestaurants();
    }

    if (section === "categories" && categories.length === 0) {
      await fetchCategories();
    }

    if (section === "menu_items" && menuItems.length === 0) {
      await fetchMenuItems();
    }

    if (section === "orders" && restaurantOrders.length === 0) {
      await fetchRestaurantOrders();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const getPageTitle = () => {
    switch (activeSection) {
      case "dashboard":
        return "Restaurant Dashboard";
      case "restaurants":
        return "My Restaurant";
      case "categories":
        return "Categories";
      case "menu_items":
        return "Menu Items";
      case "orders":
        return "Orders";
      default:
        return "Restaurant Dashboard";
    }
  };

  const summary = {
    total_restaurants: restaurants.length,
    total_categories: categories.length,
    total_menu_items: menuItems.length,
    active_menu_items: menuItems.filter((item) => item.is_available).length,
  };

  const totalRevenueThisMonth = useMemo(() => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  return restaurantOrders
    .filter((order) => {
      if (!order.created_at) return false;

      const orderDate = new Date(order.created_at);

      return (
        order.status === "delivered" &&
        orderDate.getMonth() === currentMonth &&
        orderDate.getFullYear() === currentYear
      );
    })
    .reduce((total, order) => {
      return total + Number(order.final_amount || 0);
    }, 0);
}, [restaurantOrders]);

  const highestSellingDishData = useMemo(() => {
    const salesMap = {};

    restaurantOrders
      .filter((order) => order.status !== "cancelled")
      .forEach((order) => {
        (order.items || []).forEach((item) => {
          const key = item.menu_item_name || "Unknown Item";

          if (!salesMap[key]) {
            salesMap[key] = 0;
          }

          salesMap[key] += Number(item.quantity || 0);
        });
      });

    return Object.entries(salesMap)
      .map(([name, quantity]) => ({
        name,
        quantity,
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [restaurantOrders]);

  const handleEditRestaurant = (item) => {
    setEditingRestaurant(item);
    setRestaurantFormData({
      name: item.name || "",
      city: item.city || "",
      email: item.email || "",
      image: null,
    });
    setShowRestaurantModal(true);
  };

  const handleAddCategoryClick = () => {
    setEditingCategory(null);
    setCategoryFormData({
      restaurant: restaurants[0]?.id || "",
      name: "",
      description: "",
      is_veg: false,
      display_order: 0,
      is_active: true,
      image: null,
    });
    setShowCategoryModal(true);
  };

  const handleEditCategoryClick = (item) => {
    setEditingCategory(item);
    setCategoryFormData({
      restaurant: item.restaurant || "",
      name: item.name || "",
      description: item.description || "",
      is_veg: item.is_veg || false,
      display_order: item.display_order || 0,
      is_active: item.is_active ?? true,
      image: null,
    });
    setShowCategoryModal(true);
  };

  const handleRestaurantSubmit = async () => {
    try {
      setRestaurantActionLoading(true);

      const formData = new FormData();
      formData.append("name", restaurantFormData.name);
      formData.append("city", restaurantFormData.city);
      formData.append("email", restaurantFormData.email);

      if (restaurantFormData.image) {
        formData.append("image", restaurantFormData.image);
      }

      await updateRestaurant(editingRestaurant.id, formData);

      alert("Restaurant updated successfully");

      setShowRestaurantModal(false);
      fetchRestaurants();
    } catch (err) {
      console.error(err);
      alert("Failed to update restaurant");
    } finally {
      setRestaurantActionLoading(false);
    }
  };

  const handleCategorySubmit = async () => {
    if (!categoryFormData.restaurant || !categoryFormData.name.trim()) {
      alert("Restaurant and category name are required");
      return;
    }

    try {
      setCategoryActionLoading(true);

      const formPayload = new FormData();
      formPayload.append("restaurant", categoryFormData.restaurant);
      formPayload.append("name", categoryFormData.name);
      formPayload.append("description", categoryFormData.description);
      formPayload.append("is_veg", categoryFormData.is_veg);
      formPayload.append("display_order", categoryFormData.display_order);
      formPayload.append("is_active", categoryFormData.is_active);

      if (categoryFormData.image) {
        formPayload.append("image", categoryFormData.image);
      }

      if (editingCategory) {
        await updateCategory(editingCategory.id, formPayload);
        alert("Category updated successfully");
      } else {
        await addCategory(formPayload);
        alert("Category added successfully");
      }

      resetCategoryForm();
      fetchCategories();
    } catch (error) {
      console.error("Category save failed:", error);
      const message =
        error?.response?.data?.non_field_errors?.[0] ||
        error?.response?.data?.error ||
        "Failed to save category";
      alert(message);
    } finally {
      setCategoryActionLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) return;

    try {
      await deleteCategory(id);
      alert("Category deleted successfully");
      fetchCategories();
    } catch (error) {
      console.error("Delete category failed:", error);
      const message =
        error?.response?.data?.error || "Failed to delete category";
      alert(message);
    }
  };

  const handleAddMenuItemClick = () => {
    setEditingMenuItem(null);
    setMenuItemFormData({
      restaurant: restaurants[0]?.id || "",
      category: "",
      name: "",
      description: "",
      price: "",
      is_veg: false,
      is_available: true,
      menu_image: null,
    });
    setShowMenuItemModal(true);
  };

  const handleEditMenuItemClick = (item) => {
    setEditingMenuItem(item);
    setMenuItemFormData({
      restaurant: item.restaurant || "",
      category: item.category || "",
      name: item.name || "",
      description: item.description || "",
      price: item.price || "",
      is_veg: item.is_veg || false,
      is_available: item.is_available ?? true,
      menu_image: null,
    });
    setShowMenuItemModal(true);
  };

  const handleMenuItemSubmit = async () => {
    if (
      !menuItemFormData.restaurant ||
      !menuItemFormData.category ||
      !menuItemFormData.name.trim() ||
      !menuItemFormData.description.trim() ||
      !menuItemFormData.price
    ) {
      alert("Restaurant, category, name, description and price are required");
      return;
    }

    try {
      setMenuItemActionLoading(true);

      const formPayload = new FormData();
      formPayload.append("restaurant", menuItemFormData.restaurant);
      formPayload.append("category", menuItemFormData.category);
      formPayload.append("name", menuItemFormData.name);
      formPayload.append("description", menuItemFormData.description);
      formPayload.append("price", menuItemFormData.price);
      formPayload.append("is_veg", menuItemFormData.is_veg);
      formPayload.append("is_available", menuItemFormData.is_available);

      if (menuItemFormData.menu_image) {
        formPayload.append("menu_image", menuItemFormData.menu_image);
      }

      if (editingMenuItem) {
        await updateMenuItem(editingMenuItem.id, formPayload);
        alert("Menu item updated successfully");
      } else {
        await addMenuItem(formPayload);
        alert("Menu item added successfully");
      }

      resetMenuItemForm();
      fetchMenuItems();
    } catch (error) {
      console.error("Menu item save failed:", error);
      const message =
        error?.response?.data?.non_field_errors?.[0] ||
        error?.response?.data?.error ||
        "Failed to save menu item";
      alert(message);
    } finally {
      setMenuItemActionLoading(false);
    }
  };

  const handleDeleteMenuItem = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this menu item?"
    );

    if (!confirmDelete) return;

    try {
      await deleteMenuItem(id);
      alert("Menu item deleted successfully");
      fetchMenuItems();
    } catch (error) {
      console.error("Delete menu item failed:", error);
      const message =
        error?.response?.data?.error || "Failed to delete menu item";
      alert(message);
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <>
            <RestaurantOverview
              summary={summary}
              totalRevenue={totalRevenueThisMonth}
              recentRestaurants={restaurants.slice(0, 5)}
              recentCategories={categories.slice(0, 5)}
              recentMenuItems={menuItems.slice(0, 5)}
              onViewRestaurants={() => handleSectionChange("restaurants")}
              onViewCategories={() => handleSectionChange("categories")}
              onViewMenuItems={() => handleSectionChange("menu_items")}
            />

            <HighestSellingDishChart
              data={highestSellingDishData}
              loading={loadingOrders}
              error={orderError}
            />
          </>
        );

      case "restaurants":
        return (
          <>
            {loadingRestaurants && <p>Loading restaurants...</p>}
            {restaurantError && <p>{restaurantError}</p>}
            {!loadingRestaurants && !restaurantError && (
              <MyRestaurantList
                restaurants={restaurants}
                onEditRestaurant={handleEditRestaurant}
              />
            )}
          </>
        );

      case "categories":
        return (
          <>
            {loadingCategories && <p>Loading categories...</p>}
            {categoryError && <p>{categoryError}</p>}
            {!loadingCategories && !categoryError && (
              <CategoryList
                categories={categories}
                onAddCategory={handleAddCategoryClick}
                onEditCategory={handleEditCategoryClick}
                onDeleteCategory={handleDeleteCategory}
              />
            )}
          </>
        );

      case "menu_items":
        return (
          <>
            {loadingMenuItems && <p>Loading menu items...</p>}
            {menuError && <p>{menuError}</p>}
            {!loadingMenuItems && !menuError && (
              <MenuItemList
                menuItems={menuItems}
                onAddMenuItem={handleAddMenuItemClick}
                onEditMenuItem={handleEditMenuItemClick}
                onDeleteMenuItem={handleDeleteMenuItem}
              />
            )}
          </>
        );

      case "orders":
        return <OrdersList />;

      default:
        return null;
    }
  };

  return (
    <div className="restaurant-dashboard">
      <RestaurantSidebar
        activeSection={activeSection}
        setActiveSection={handleSectionChange}
        handleLogout={handleLogout}
      />

      <main className="restaurant-main">
        <EditRestaurantModal
          showModal={showRestaurantModal}
          onClose={() => setShowRestaurantModal(false)}
          onSubmit={handleRestaurantSubmit}
          formData={restaurantFormData}
          setFormData={setRestaurantFormData}
          editingRestaurant={editingRestaurant}
          actionLoading={restaurantActionLoading}
        />
        <AddEditCategoryModal
          showModal={showCategoryModal}
          onClose={resetCategoryForm}
          onSubmit={handleCategorySubmit}
          formData={categoryFormData}
          setFormData={setCategoryFormData}
          restaurants={restaurants}
          editingCategory={editingCategory}
          actionLoading={categoryActionLoading}
        />

        <AddEditMenuItemModal
          showModal={showMenuItemModal}
          onClose={resetMenuItemForm}
          onSubmit={handleMenuItemSubmit}
          formData={menuItemFormData}
          setFormData={setMenuItemFormData}
          restaurants={restaurants}
          categories={categories}
          editingMenuItem={editingMenuItem}
          actionLoading={menuItemActionLoading}
        />

        <RestaurantHeader title={getPageTitle()} />
        {renderContent()}
      </main>
    </div>
  );
};

export default RestaurantDashboard;