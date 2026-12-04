import { createProductAction, updateProductAction } from "@/app/admin/actions";

export interface AdminCategoryOption {
  id: string;
  name: string;
}

export interface AdminProductData {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  description: string;
  price: number;
  costPrice: number | null;
  oldPrice: number | null;
  unit: string;
  image: string;
  stock: number;
  categoryId: string;
  isFeatured: boolean;
  isOrganic: boolean;
  isActive: boolean;
  badge: string | null;
  origin: string | null;
}

const inputCls = "mt-1 w-full rounded-xl border border-[#e8dcc6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20";
const labelCls = "text-sm font-semibold text-[#0f2e1d]";

interface ProductFormProps {
  categories: AdminCategoryOption[];
  product?: AdminProductData;
  createAction?: (formData: FormData) => Promise<void>;
  updateAction?: (formData: FormData) => Promise<void>;
}

export default function ProductForm({ categories, product, createAction, updateAction }: ProductFormProps) {
  const isEdit = Boolean(product);
  return (
    <form action={isEdit ? (updateAction ?? updateProductAction) : (createAction ?? createProductAction)} className="space-y-4 rounded-3xl border border-[#e8dcc6] bg-white p-6">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelCls} htmlFor="name">Product name *</label><input id="name" name="name" required defaultValue={product?.name ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="nameBn">Bengali name</label><input id="nameBn" name="nameBn" defaultValue={product?.nameBn ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="slug">Slug (URL)</label><input id="slug" name="slug" placeholder="auto from name" defaultValue={product?.slug ?? ""} className={inputCls} /></div>
        <div>
          <label className={labelCls} htmlFor="categoryId">Category *</label>
          <select id="categoryId" name="categoryId" required defaultValue={product?.categoryId ?? ""} className={inputCls}>
            <option value="" disabled>Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div><label className={labelCls} htmlFor="price">Selling Price (৳) *</label><input id="price" name="price" type="number" min="0" required defaultValue={product?.price ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="costPrice">Buying / Cost Price (৳)</label><input id="costPrice" name="costPrice" type="number" min="0" defaultValue={product?.costPrice ?? ""} placeholder="Profit hisaber jonno" className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="oldPrice">Old price (৳)</label><input id="oldPrice" name="oldPrice" type="number" min="0" defaultValue={product?.oldPrice ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="unit">Unit *</label><input id="unit" name="unit" placeholder="1 Litre / 500g / 5kg" defaultValue={product?.unit ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="stock">Stock *</label><input id="stock" name="stock" type="number" min="0" required defaultValue={product?.stock ?? 0} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="image">Image path</label><input id="image" name="image" placeholder="/products/mustard-oil.jpg" defaultValue={product?.image ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="origin">Origin</label><input id="origin" name="origin" placeholder="Pabna" defaultValue={product?.origin ?? ""} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="badge">Badge</label><input id="badge" name="badge" placeholder="Bestseller" defaultValue={product?.badge ?? ""} className={inputCls} /></div>
      </div>
      <div><label className={labelCls} htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={product?.description ?? ""} className={inputCls} /></div>
      <div className="flex flex-wrap gap-5 text-sm font-medium">
        <label className="flex items-center gap-2"><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="h-4 w-4 accent-[#185632]" /> Featured</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="isOrganic" defaultChecked={product?.isOrganic ?? false} className="h-4 w-4 accent-[#185632]" /> Organic</label>
        {isEdit && <label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="h-4 w-4 accent-[#185632]" /> Active (visible in store)</label>}
      </div>
      <button className="rounded-full bg-[#185632] px-7 py-3 font-bold text-white hover:bg-[#0f2e1d]">{isEdit ? "Save Changes" : "Add Product"}</button>
    </form>
  );
}
