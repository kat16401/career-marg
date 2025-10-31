import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
} from "react-icons/fa";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // <-- Skeleton loading state

  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState({
    name: "",
    description: "",
  });

  const fetchCategories = async () => {
    try {
      setIsLoading(true); // start loading
      const res = await fetch("http://localhost:9000/api/categories/get");
      const result = await res.json();
      setCategories(result.data);
      setFilteredCategories(result.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch categories");
    } finally {
      setIsLoading(false); // loading done
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSearch = (event) => {
    const query = event.target.value.toLowerCase();
    setSearch(query);
    const results = categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query)
    );
    setFilteredCategories(results);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );
    if (!confirmDelete) return;

    try {
      await fetch(`http://localhost:9000/api/categories/delete/${id}`, {
        method: "DELETE",
      });
      toast.success("Category deleted successfully");
      fetchCategories();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete category");
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newCategory.name || !newCategory.description) {
      toast.warning("Name and description are required");
      return;
    }

    try {
      await fetch(`http://localhost:9000/api/categories/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCategory),
      });
      toast.success("Category added successfully");
      setNewCategory({ name: "", description: "" });
      setIsAddingNew(false);
      fetchCategories();
    } catch (error) {
      console.error(error);
      toast.error("Failed to add category");
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setEditingData({
      name: cat.name,
      description: cat.description,
    });
  };

  const handleUpdate = async (id) => {
    if (!editingData.name || !editingData.description) {
      toast.warning("Name and description are required");
      return;
    }

    try {
      await fetch(`http://localhost:9000/api/categories/update/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingData),
      });
      toast.success("Category updated successfully");
      setEditingId(null);
      fetchCategories();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update category");
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-6 mb-8 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-semibold text-gray-800">
          Categories Management
        </h1>
        <div className="relative w-full md:w-64">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={handleSearch}
            className="w-full py-2 pl-10 pr-4 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Actions Section */}
      <div className="mb-6">
        {!isAddingNew ? (
          <button
            onClick={() => setIsAddingNew(true)}
            className="flex items-center px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <FaPlus className="mr-2" />
            Add New Category
          </button>
        ) : (
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <h3 className="mb-3 text-lg font-medium text-gray-800">
              Add New Category
            </h3>
            <form onSubmit={handleAdd} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    Category Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter category name"
                    value={newCategory.name}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, name: e.target.value })
                    }
                    className="w-full p-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <input
                    type="text"
                    placeholder="Enter description"
                    value={newCategory.description}
                    onChange={(e) =>
                      setNewCategory({
                        ...newCategory,
                        description: e.target.value,
                      })
                    }
                    className="w-full p-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Categories Table */}
      <div className="overflow-hidden border border-gray-200 rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Name
              </th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Description
              </th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-center text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isLoading ? (
              // Skeleton rows
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index}>
                  <td className="px-6 py-4">
                    <div className="w-32 h-4 bg-gray-200 rounded animate-pulse"></div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="w-48 h-4 bg-gray-200 rounded animate-pulse"></div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="w-24 h-8 mx-auto bg-gray-200 rounded animate-pulse"></div>
                  </td>
                </tr>
              ))
            ) : filteredCategories.length > 0 ? (
              filteredCategories.map((cat) => (
                <tr key={cat._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === cat._id ? (
                      <input
                        value={editingData.name}
                        onChange={(e) =>
                          setEditingData({
                            ...editingData,
                            name: e.target.value,
                          })
                        }
                        className="w-full p-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    ) : (
                      <div className="text-sm font-medium text-gray-900">
                        {cat.name}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === cat._id ? (
                      <input
                        value={editingData.description}
                        onChange={(e) =>
                          setEditingData({
                            ...editingData,
                            description: e.target.value,
                          })
                        }
                        className="w-full p-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    ) : (
                      <div className="text-sm text-gray-700">
                        {cat.description}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      {editingId === cat._id ? (
                        <>
                          <button
                            onClick={() => handleUpdate(cat._id)}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                          >
                            <FaSave className="mr-1" />
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                          >
                            <FaTimes className="mr-1" />
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(cat)}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-amber-500 rounded-md hover:bg-amber-600"
                          >
                            <FaEdit className="mr-1" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(cat._id)}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-red-500 rounded-md hover:bg-red-600"
                          >
                            <FaTrash className="mr-1" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="3"
                  className="px-6 py-10 text-sm text-center text-gray-500"
                >
                  {search ? (
                    <div>
                      <p className="font-medium">No results found</p>
                      <p className="mt-1">Try adjusting your search criteria</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium">No categories available</p>
                      <p className="mt-1">
                        Create a new category to get started
                      </p>
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
