"use client";

import { useEffect, useState, useRef } from "react";

import {
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
  ImagePlus,
  ImageOff,
  Loader2,
  PackageOpen,
  IndianRupee,
  ExternalLink ,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

import {
  addCatalogueProduct,
  uploadCatalogueImage,
} from "@/app/actions/catalogue";

const INITIAL_FORM = {
  name: "",
  price: "",
  file: null,
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

// STAT CARD

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#64748B]">{title}</p>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-3 text-2xl font-bold text-[#142D2A]">{value}</h2>

      <p className="mt-1 text-xs text-[#64748B]">{description}</p>
    </div>
  );
}

// PRODUCT IMAGE

function ProductImage({ src, name }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-[#F5F9F8]">
      {!src || failed ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-[#94A3B8]">
          <ImageOff size={32} />

          <span className="text-xs">Image unavailable</span>
        </div>
      ) : (
        <img
          src={src}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      )}
    </div>
  );
}

// MAIN COMPONENT

export default function CatalogueClient({ initialProducts = [] }) {
  const [products, setProducts] = useState(initialProducts);

  const [showModal, setShowModal] = useState(false);

  const [loading, setLoading] = useState(false);

  const [loadingText, setLoadingText] = useState("");

  const [form, setForm] = useState({ ...INITIAL_FORM });

  const [preview, setPreview] = useState("");

  const fileInputRef = useRef(null);

  // OPEN MODAL

  function openModal() {
    setForm({ ...INITIAL_FORM });
    setShowModal(true);
  }

  // CLOSE MODAL

  function closeModal() {
    if (loading) return;

    setShowModal(false);
    setForm({ ...INITIAL_FORM });
  }

  // HANDLE INPUT CHANGE

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // HANDLE IMAGE SELECTION

  function handleImageChange(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG or WEBP image");

      e.target.value = "";

      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be under 2 MB");

      e.target.value = "";

      return;
    }

    setForm((prev) => ({
      ...prev,
      file,
    }));

    e.target.value = "";
  }

  // REMOVE SELECTED IMAGE

  function removeImage() {
    if (loading) return;

    setForm((prev) => ({
      ...prev,
      file: null,
    }));

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // GENERATE LOCAL IMAGE PREVIEW

  useEffect(() => {
    if (!form.file) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(form.file);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [form.file]);

  // CLOSE MODAL ON ESCAPE

  useEffect(() => {
    if (!showModal) return;

    const handleEscape = (e) => {
      if (e.key === "Escape" && !loading) {
        setShowModal(false);
        setForm({ ...INITIAL_FORM });
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showModal, loading]);

  // ADD PRODUCT

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    if (!form.name.trim() || !form.price || !form.file) {
      toast.error("Please fill all fields");
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setLoading(true);

    try {
      // STEP 1: UPLOAD IMAGE

      setLoadingText("Uploading photo...");

      const imageFormData = new FormData();

      imageFormData.append("file", form.file);

      const uploadResult = await uploadCatalogueImage(imageFormData);

      if (!uploadResult.success) {
        toast.error(uploadResult.error || "Image upload failed");

        return;
      }

      // STEP 2: SAVE PRODUCT DETAILS

      setLoadingText("Saving product...");

      const result = await addCatalogueProduct({
        name: form.name.trim(),
        price,
        image_url: uploadResult.image_url,
      });

      if (!result.success) {
        toast.error(result.error || "Unable to save product");

        return;
      }

      // STEP 3: UPDATE PRODUCT LIST

      setProducts((prev) => [result.data, ...prev]);

      toast.success("Product added to catalogue");

      setShowModal(false);

      setForm({ ...INITIAL_FORM });
    } catch (error) {
      console.error("Catalogue error:", error);

      toast.error("Something went wrong");
    } finally {
      setLoading(false);
      setLoadingText("");
    }
  }

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">Catalogue</h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Showcase your latest collection to customers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* VIEW WEBSITE */}

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#0F766E] bg-white px-4 py-2.5 text-sm font-medium text-[#0F766E] transition-colors hover:bg-[#CCFBF1] sm:flex-none"
          >
            <ExternalLink size={17} />
            View Website
          </Link>

          {/* ADD PRODUCT */}

          <button
            type="button"
            onClick={openModal}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] sm:flex-none"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* STATIC STATS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          title="Published Products"
          value="24"
          icon={ShoppingBag}
          description="Products in your online collection"
        />

        <StatCard
          title="New Arrivals"
          value="8"
          icon={Sparkles}
          description="Recently added collection"
        />

        <StatCard
          title="Active Offers"
          value="5"
          icon={Tag}
          description="Products with special offers"
        />
      </div>

      <p className="text-xs text-[#64748B]">
        Overview statistics are sample values for the demo.
      </p>

      {/* COLLECTION HEADER */}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#142D2A]">
            Your Collection
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Manage products in your digital catalogue.
          </p>
        </div>

        <span className="shrink-0 rounded-lg bg-[#CCFBF1] px-3 py-1.5 text-xs font-medium text-[#0F766E]">
          {products.length} Products
        </span>
      </div>

      {/* PRODUCT GRID */}

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {products.map((product) => (
            <div
              key={product.id}
              className="group overflow-hidden rounded-xl border border-[#E2E8E5] bg-white transition-shadow hover:shadow-md"
            >
              <ProductImage src={product.image_url} name={product.name} />

              <div className="space-y-2 p-3 sm:p-4">
                <h3 className="line-clamp-2 text-sm font-semibold text-[#142D2A] sm:text-base">
                  {product.name}
                </h3>

                <p className="text-lg font-bold text-[#0F766E]">
                  {money(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8E5] bg-white px-5 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CCFBF1]">
            <PackageOpen size={32} className="text-[#0F766E]" />
          </div>

          <h3 className="mt-4 font-semibold text-[#142D2A]">
            Your catalogue is empty
          </h3>

          <p className="mt-2 max-w-xs text-sm text-[#64748B]">
            Add your first product and start building your digital collection.
          </p>

          <button
            type="button"
            onClick={openModal}
            className="mt-5 flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
          >
            <Plus size={17} />
            Add First Product
          </button>
        </div>
      )}

      {/* ADD PRODUCT MODAL */}

      {showModal && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalogue-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-[#E2E8E5] p-5">
              <div>
                <h2
                  id="catalogue-modal-title"
                  className="text-lg font-semibold text-[#142D2A]"
                >
                  Add Catalogue Product
                </h2>

                <p className="mt-1 text-xs text-[#64748B]">
                  Add a product to your collection.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close modal"
                disabled={loading}
                onClick={closeModal}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9F8] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-5 p-5">
                {/* PRODUCT NAME */}

                <div>
                  <label
                    htmlFor="catalogue-name"
                    className="mb-2 block text-sm font-medium text-[#142D2A]"
                  >
                    Product Name
                    <span className="ml-1 text-[#DC2626]">*</span>
                  </label>

                  <input
                    id="catalogue-name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Premium Cotton Shirt"
                    required
                    autoFocus
                    disabled={loading}
                    className="w-full rounded-lg border border-[#E2E8E5] px-3.5 py-3 text-sm text-[#142D2A] outline-none placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1] disabled:bg-[#F5F9F8]"
                  />
                </div>

                {/* PRICE */}

                <div>
                  <label
                    htmlFor="catalogue-price"
                    className="mb-2 block text-sm font-medium text-[#142D2A]"
                  >
                    Selling Price
                    <span className="ml-1 text-[#DC2626]">*</span>
                  </label>

                  <div className="relative">
                    <IndianRupee
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                    />

                    <input
                      id="catalogue-price"
                      type="number"
                      name="price"
                      min="0.01"
                      step="0.01"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="799"
                      required
                      disabled={loading}
                      className="w-full rounded-lg border border-[#E2E8E5] py-3 pl-10 pr-3.5 text-sm text-[#142D2A] outline-none placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1] disabled:bg-[#F5F9F8]"
                    />
                  </div>
                </div>

                {/* PRODUCT PHOTO */}

                <div>
                  <label
                    htmlFor="catalogue-image"
                    className="mb-2 block text-sm font-medium text-[#142D2A]"
                  >
                    Product Photo
                    <span className="ml-1 text-[#DC2626]">*</span>
                  </label>

                  {/* HIDDEN FILE INPUT */}

                  <input
                    ref={fileInputRef}
                    id="catalogue-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    disabled={loading}
                    className="hidden"
                  />

                  {preview ? (
                    <div className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-[#F5F9F8]">
                      {/* IMAGE PREVIEW */}

                      <div className="relative flex h-56 items-center justify-center p-3">
                        <img
                          src={preview}
                          alt="Product preview"
                          className="h-full max-w-full rounded-lg object-contain"
                        />

                        {/* REMOVE IMAGE */}

                        <button
                          type="button"
                          aria-label="Remove selected photo"
                          disabled={loading}
                          onClick={removeImage}
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#DC2626] shadow-sm hover:bg-[#FEE2E2] disabled:opacity-50"
                        >
                          <X size={17} />
                        </button>
                      </div>

                      {/* FILE DETAILS */}

                      <div className="flex items-center justify-between gap-3 border-t border-[#E2E8E5] bg-white p-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#142D2A]">
                            {form.file?.name}
                          </p>

                          <p className="mt-1 text-xs text-[#64748B]">
                            {((form.file?.size || 0) / 1024).toFixed(1)} KB
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => fileInputRef.current?.click()}
                          className="shrink-0 rounded-lg bg-[#CCFBF1] px-3 py-2 text-xs font-medium text-[#0F766E] hover:bg-[#99F6E4] disabled:opacity-50"
                        >
                          Change Photo
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* UPLOAD AREA */

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E2E8E5] bg-[#F5F9F8] px-4 py-8 text-center transition-colors hover:border-[#0F766E] hover:bg-[#CCFBF1]/30 disabled:opacity-50"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#CCFBF1]">
                        <ImagePlus size={26} className="text-[#0F766E]" />
                      </div>

                      <p className="mt-3 text-sm font-semibold text-[#0F766E]">
                        Click to upload photo
                      </p>

                      <p className="mt-1 text-xs text-[#64748B]">
                        Choose from your gallery or computer
                      </p>

                      <p className="mt-2 text-xs text-[#94A3B8]">
                        JPG, PNG or WEBP · Max 2 MB
                      </p>
                    </button>
                  )}
                </div>
              </div>

              {/* MODAL FOOTER */}

              <div className="flex justify-end gap-3 border-t border-[#E2E8E5] p-5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={closeModal}
                  className="rounded-lg border border-[#E2E8E5] px-4 py-2.5 text-sm font-medium text-[#64748B] hover:bg-[#F5F9F8] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />

                      {loadingText || "Adding..."}
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Add Product
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
