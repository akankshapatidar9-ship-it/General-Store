import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { categories } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";

const ProductList = () => {
  const { products, fetchProducts, axios } = useAppContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [localProducts, setLocalProducts] = useState(products);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", price: "", category: "" });
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => {
    setLocalProducts(products);
  }, [products]);

  const toggleStock = async (id, inStock) => {
    try {
      const { data } = await axios.post("/api/product/stock", { id, inStock });
      if (data.success) {
        fetchProducts();
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getImageSrc = (imageValue) => {
    if (!imageValue) return "";
    if (imageValue instanceof File) {
      return URL.createObjectURL(imageValue);
    }
    if (typeof imageValue === "string" && (imageValue.startsWith("http") || imageValue.startsWith("blob:"))) {
      return imageValue;
    }
    return `http://localhost:5000/images/${imageValue}`;
  };

  const startEdit = (product) => {
    setEditingProductId(product._id);
    setEditForm({
      name: product.name || "",
      price: product.offerPrice ?? product.price ?? "",
      category: product.category || "",
    });
    setSelectedImages([]);
    setImagePreviews([]);
  };

  const cancelEdit = () => {
    setEditingProductId(null);
    setEditForm({ name: "", price: "", category: "" });
    setSelectedImages([]);
    setImagePreviews([]);
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImages((prev) => [...prev, { file, preview: event.target.result }]);
        setImagePreviews((prev) => [...prev, event.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSave = (productId) => {
    setLocalProducts((prev) =>
      prev.map((product) => {
        if (product._id !== productId) return product;

        const newImages = selectedImages.map((img) => img.preview);
        const updatedImages = newImages.length
          ? [...(product.image || []), ...newImages]
          : product.image || [];

        return {
          ...product,
          name: editForm.name.trim() || product.name,
          price: Number(editForm.price) || product.price || product.offerPrice,
          offerPrice: Number(editForm.price) || product.offerPrice || product.price,
          category: editForm.category || product.category,
          image: updatedImages,
        };
      })
    );

    toast.success("Product updated locally");
    cancelEdit();
  };

  const filteredProducts = localProducts.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 py-10 flex flex-col justify-between">
      <div className="w-full md:p-10 p-4">
        <h2 className="pb-4 text-lg font-medium">All Products</h2>

        <input
          type="text"
          placeholder="Search product..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-4 w-full max-w-sm p-2 border border-gray-300 rounded outline-orange-400"
        />

        <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
          <table className="md:table-auto table-fixed w-full overflow-hidden">
            <thead className="text-gray-900 text-sm text-left">
              <tr>
                <th className="px-4 py-3 font-semibold truncate">Product</th>
                <th className="px-4 py-3 font-semibold truncate">Category</th>
                <th className="px-4 py-3 font-semibold truncate hidden md:block">Selling Price</th>
                <th className="px-4 py-3 font-semibold truncate">In Stock</th>
              </tr>
            </thead>

            <tbody className="text-sm text-gray-500">
              {filteredProducts.map((product) => (
                <React.Fragment key={product._id}>
                  <tr className="border-t border-gray-500/20">
                    <td className="md:px-4 pl-2 md:pl-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-3 truncate">
                          <div className="border border-gray-300 rounded p-2">
                            <img
                              src={getImageSrc(product.image?.[0])}
                              alt="Product"
                              className="w-16 h-16 object-cover"
                            />
                          </div>
                          <span className="truncate max-sm:hidden w-full">{product.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => startEdit(product)}
                          className="rounded border border-orange-400 px-2.5 py-1 text-xs font-medium text-orange-500 hover:bg-orange-50"
                        >
                          Edit
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3">{product.category}</td>
                    <td className="px-4 py-3 max-sm:hidden">₹{product.offerPrice}</td>
                    <td className="px-4 py-3">
                      <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={product.inStock}
                          onChange={() => toggleStock(product._id, !product.inStock)}
                        />
                        <div className="w-12 h-7 bg-slate-300 rounded-full peer peer-checked:bg-orange-400 transition-colors duration-200"></div>
                        <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                      </label>
                    </td>
                  </tr>

                  {editingProductId === product._id && (
                    <tr key={`${product._id}-edit`} className="border-t border-gray-500/20 bg-orange-50/50">
                      <td colSpan="4" className="px-4 py-4">
                        <div className="space-y-4 rounded-md border border-orange-200 bg-white p-3">
                          <div className="grid gap-3 md:grid-cols-2">
                            <div className="flex flex-col gap-1">
                              <label className="text-sm font-medium text-gray-700">Name</label>
                              <input
                                type="text"
                                value={editForm.name}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                                className="rounded border border-gray-300 px-3 py-2 outline-orange-400"
                              />
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="text-sm font-medium text-gray-700">Price</label>
                              <input
                                type="number"
                                value={editForm.price}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, price: e.target.value }))}
                                className="rounded border border-gray-300 px-3 py-2 outline-orange-400"
                              />
                            </div>

                            <div className="flex flex-col gap-1 md:col-span-2">
                              <label className="text-sm font-medium text-gray-700">Category</label>
                              <select
                                value={editForm.category}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, category: e.target.value }))}
                                className="rounded border border-gray-300 px-3 py-2 outline-orange-400"
                              >
                                <option value="">Select Category</option>
                                {categories.map((category, index) => (
                                  <option value={category.path} key={index}>
                                    {category.path}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2">
                              <label className="text-sm font-medium text-gray-700">Add Images</label>
                              <input
                                key={editingProductId}
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleImageSelect}
                                className="text-sm border border-gray-300 rounded px-2 py-1 cursor-pointer"
                              />
                              <div className="flex flex-wrap gap-2">
                                {product.image?.map((image, index) => (
                                  <img
                                    key={`${product._id}-existing-${index}`}
                                    src={getImageSrc(image)}
                                    alt="Existing product"
                                    className="h-16 w-16 rounded object-cover border border-gray-300"
                                  />
                                ))}
                                {imagePreviews.map((preview, index) => (
                                  <img
                                    key={`${product._id}-preview-${index}`}
                                    src={preview}
                                    alt="New preview"
                                    className="h-16 w-16 rounded object-cover border border-orange-300"
                                  />
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSave(product._id)}
                              className="rounded bg-orange-400 px-4 py-2 text-sm font-medium text-white hover:bg-orange-500"
                            >
                              Save locally
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductList;

