import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  createProduct,
  updateProduct,
  fetchProductById,
  clearSelectedProduct,
} from "../features/products/productsSlice";

const CATEGORIES = [
  "Electronics",
  "Vehicles",
  "Furniture",
  "Fashion",
  "Books",
  "Sports",
  "Other",
];

const DEFAULT_VALUES = {
  title: "",
  description: "",
  price: "",
  category: "Electronics",
  imageUrl: "",
};

const MAX_IMAGE_DIMENSION = 1000;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const compressImageFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = Math.min(
          1,
          MAX_IMAGE_DIMENSION / Math.max(img.width, img.height)
        );
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

export default function Sell() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [imageModeOverride, setImageModeOverride] = useState(null);
  const [fileError, setFileError] = useState("");

  const { selectedProduct, loading, error } = useSelector(
    (state) => state.products
  );
  const { user } = useSelector((state) => state.auth);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty, isValid, isSubmitting },
  } = useForm({
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const previewUrl = useWatch({ control, name: "imageUrl" });
  const imageMode =
    imageModeOverride ??
    (isEditMode && selectedProduct?.imageUrl?.startsWith("data:image/")
      ? "upload"
      : "link");

  useEffect(() => {
    if (isEditMode) {
      dispatch(fetchProductById(id));
    } else {
      dispatch(clearSelectedProduct());
      reset(DEFAULT_VALUES);
    }
    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id, isEditMode, reset]);

  useEffect(() => {
    if (isEditMode && selectedProduct) {
      const sellerId = selectedProduct.seller?._id || selectedProduct.seller;
      const currentUserId = user?._id || user?.id;

      if (sellerId && currentUserId && sellerId !== currentUserId) {
        navigate("/", { replace: true });
        return;
      }

      reset({
        title: selectedProduct.title || "",
        description: selectedProduct.description || "",
        price: selectedProduct.price ?? "",
        category: selectedProduct.category || "Electronics",
        imageUrl: selectedProduct.imageUrl || "",
      });
    }
  }, [isEditMode, selectedProduct, reset, user, navigate]);

  const handleModeSwitch = (mode) => {
    setImageModeOverride(mode);
    setFileError("");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    setFileError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFileError("Please select a valid image file (PNG, JPG, WebP, etc.).");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setFileError("Image must be smaller than 5 MB.");
      return;
    }

    try {
      const dataUrl = await compressImageFile(file);
      setValue("imageUrl", dataUrl, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } catch (err) {
      setFileError(err.message || "Could not process image.");
    }
  };

  const imageUrlField = register("imageUrl", {
    required: "Please provide an image link or upload an image",
    pattern: {
      value: /^(https?:\/\/.+|data:image\/[a-zA-Z0-9.+-]+;base64,.+)/i,
      message: "Enter a valid http(s) URL or upload an image from your device",
    },
  });

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      price: Number(formData.price),
    };

    const action = isEditMode
      ? await dispatch(updateProduct({ id, productData: payload }))
      : await dispatch(createProduct(payload));

    if (!action.error) {
      navigate("/");
    }
  };

  return (
    <section className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {isEditMode ? "Edit Your Listing" : "Post a New Listing"}
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {isEditMode
            ? "Update your item details below."
            : "Fill in accurate details to reach buyers quickly."}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 space-y-5"
          noValidate
        >
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Product Title *
            </label>
            <input
              type="text"
              placeholder="e.g., Sony WH-1000XM5 Wireless Headphones"
              {...register("title", {
                required: "Title is required",
                minLength: {
                  value: 3,
                  message: "Title must be at least 3 characters",
                },
              })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.title && (
              <p className="text-red-600 text-xs mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Category & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category *
              </label>
              <select
                {...register("category", { required: "Category is required" })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                step="any"
                placeholder="e.g., 14999"
                {...register("price", {
                  required: "Price is required",
                  valueAsNumber: true,
                  validate: (val) =>
                    (!Number.isNaN(val) && val > 0) ||
                    "Price must be a positive number",
                })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.price && (
                <p className="text-red-600 text-xs mt-1">{errors.price.message}</p>
              )}
            </div>
          </div>

          {/* Product Image: Link or Upload */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700">
                Product Image *
              </label>
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                <button
                  type="button"
                  onClick={() => handleModeSwitch("link")}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                    imageMode === "link"
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Image Link
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch("upload")}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                    imageMode === "upload"
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Upload from Device
                </button>
              </div>
            </div>

            {imageMode === "link" ? (
              <input
                type="url"
                placeholder="https://example.com/product-photo.jpg"
                {...imageUrlField}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 file:cursor-pointer cursor-pointer"
                />
                <p className="text-xs text-slate-400 mt-2">
                  PNG, JPG, or WebP up to 5 MB (automatically resized for fast loading)
                </p>
              </div>
            )}

            {fileError && (
              <p className="text-red-600 text-xs mt-1">{fileError}</p>
            )}
            {errors.imageUrl && (
              <p className="text-red-600 text-xs mt-1">
                {errors.imageUrl.message}
              </p>
            )}

            {previewUrl && (
              <div className="mt-3 relative w-full h-48 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={previewUrl}
                  alt="Listing preview"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  onLoad={(e) => {
                    e.currentTarget.style.display = "block";
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description *
            </label>
            <textarea
              rows={4}
              placeholder="Describe condition, age, included accessories, and reason for selling..."
              {...register("description", {
                required: "Description is required",
                minLength: {
                  value: 10,
                  message: "Description must be at least 10 characters long",
                },
              })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.description && (
              <p className="text-red-600 text-xs mt-1">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                !isValid || (isEditMode && !isDirty) || isSubmitting || loading
              }
              className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium transition cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting || loading
                ? "Saving..."
                : isEditMode
                ? "Update Listing"
                : "Publish Listing"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
