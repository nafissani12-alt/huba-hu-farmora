import type { Category, Product } from "@/types";

export const categories: Category[] = [
  { id: "1", name: "Mustard Oil", nameBn: "সরিষার তেল", slug: "mustard-oil", description: "Cold-pressed pure mustard oil from local farms", image: "/products/mustard-oil.jpg", productCount: 12, icon: "🫒" },
  { id: "2", name: "Desi Ghee", nameBn: "দেশি ঘি", slug: "desi-ghee", description: "Traditional cow ghee, slow-cooked & aromatic", image: "/products/desi-ghee.jpg", productCount: 8, icon: "🧈" },
  { id: "3", name: "Sundarbans Honey", nameBn: "সুন্দরবনের মধু", slug: "honey", description: "Raw wild honey collected from Sundarbans", image: "/products/sundarbans-honey.jpg", productCount: 6, icon: "🍯" },
  { id: "4", name: "Date Molasses", nameBn: "খেজুরের গুড়", slug: "date-molasses", description: "Winter special Khejur Gur from Rajshahi & Jashore", image: "/products/date-molasses.jpg", productCount: 9, icon: "🌴" },
  { id: "5", name: "Polao Rice", nameBn: "পোলাও চাল", slug: "polao-rice", description: "Dinajpur Chinigura & Kalijira aromatic rice", image: "/products/polao-rice.jpg", productCount: 10, icon: "🍚" },
  { id: "6", name: "Local Rice", nameBn: "দেশি চাল", slug: "local-rice", description: "Everyday staple rice, directly from farmers", image: "/products/local-rice.jpg", productCount: 14, icon: "🌾" },
  { id: "7", name: "Dates & Nuts", nameBn: "খেজুর ও বাদাম", slug: "dates-nuts", description: "Premium Ajwa, Medjool dates, almonds & cashews", image: "/products/dates-nuts.jpg", productCount: 18, icon: "🥜" },
  { id: "8", name: "Natural Spices", nameBn: "প্রাকৃতিক মসলা", slug: "spices", description: "Stone-ground spices, no colour or filler", image: "/products/spices.jpg", productCount: 22, icon: "🌶️" },
];

export const products: Product[] = [
  { id: "p1", name: "Cold-Pressed Mustard Oil", nameBn: "ঘানি ভাঙা সরিষার তেল", slug: "cold-pressed-mustard-oil-1l", description: "100% pure, ghani-pressed mustard oil. Strong pungency, perfect for fish curry & bhorta.", price: 340, oldPrice: 420, unit: "1 Litre", categorySlug: "mustard-oil", categoryName: "Mustard Oil", image: "/products/mustard-oil.jpg", rating: 4.8, reviews: 324, stock: 120, isFeatured: true, isOrganic: true, badge: "Bestseller", origin: "Pabna" },
  { id: "p2", name: "Premium Desi Cow Ghee", nameBn: "খাঁটি গাওয়া ঘি", slug: "desi-cow-ghee-500g", description: "Slow-cooked from pure cow milk cream. Grainy texture, rich aroma for polao & sweets.", price: 680, oldPrice: 780, unit: "500g Jar", categorySlug: "desi-ghee", categoryName: "Desi Ghee", image: "/products/desi-ghee.jpg", rating: 4.9, reviews: 512, stock: 64, isFeatured: true, isOrganic: true, badge: "Premium", origin: "Sirajganj" },
  { id: "p3", name: "Sundarbans Raw Honey", nameBn: "সুন্দরবনের খাঁটি মধু", slug: "sundarbans-honey-500g", description: "Unprocessed wild honey collected by Mowali. Lab-tested, no added sugar.", price: 550, oldPrice: 650, unit: "500g", categorySlug: "honey", categoryName: "Sundarbans Honey", image: "/products/sundarbans-honey.jpg", rating: 4.8, reviews: 289, stock: 45, isFeatured: true, isOrganic: true, badge: "Lab Tested", origin: "Sundarbans" },
  { id: "p4", name: "Khejur Patali Gur", nameBn: "খেজুরের পাটালি গুড়", slug: "khejur-patali-gur-1kg", description: "Winter date molasses patali, made fresh in Jashore. Perfect for pitha & payesh.", price: 420, unit: "1 kg", categorySlug: "date-molasses", categoryName: "Date Molasses", image: "/products/date-molasses.jpg", rating: 4.7, reviews: 198, stock: 80, isFeatured: true, isOrganic: false, badge: "Seasonal", origin: "Jashore" },
  { id: "p5", name: "Dinajpur Chinigura Rice", nameBn: "দিনাজপুরের চিনিগুড়া চাল", slug: "chinigura-rice-5kg", description: "Aromatic Chinigura polao rice, aged & fragrant. For biryani, polao & firni.", price: 720, oldPrice: 820, unit: "5 kg", categorySlug: "polao-rice", categoryName: "Polao Rice", image: "/products/polao-rice.jpg", rating: 4.9, reviews: 431, stock: 95, isFeatured: true, isOrganic: false, origin: "Dinajpur" },
  { id: "p6", name: "Ajwa Al-Madinah Dates", nameBn: "আজওয়া খেজুর", slug: "ajwa-dates-500g", description: "Premium Ajwa dates imported from Madinah. Soft, sweet & highly nutritious.", price: 950, oldPrice: 1150, unit: "500g Box", categorySlug: "dates-nuts", categoryName: "Dates & Nuts", image: "/products/dates-nuts.jpg", rating: 5.0, reviews: 620, stock: 38, isFeatured: true, isOrganic: true, badge: "Imported", origin: "Madinah" },
  { id: "p7", name: "Turmeric Powder - Stone Ground", nameBn: "হলুদ গুঁড়া", slug: "turmeric-powder-500g", description: "High-curcumin turmeric, stone-ground in small batches. No artificial colour.", price: 220, unit: "500g", categorySlug: "spices", categoryName: "Natural Spices", image: "/products/spices.jpg", rating: 4.6, reviews: 145, stock: 200, isFeatured: false, isOrganic: true, origin: "Khagrachari" },
  { id: "p8", name: "Miniket Premium Rice", nameBn: "মিনিকেট চাল", slug: "miniket-rice-10kg", description: "Daily cooking Miniket rice, clean & well-milled. Family pack for everyday meals.", price: 780, unit: "10 kg", categorySlug: "local-rice", categoryName: "Local Rice", image: "/products/local-rice.jpg", rating: 4.5, reviews: 267, stock: 150, isFeatured: false, isOrganic: false, origin: "Naogaon" },
];

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-IN")}`;
}
