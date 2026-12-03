export interface Category {
  id: string;
  name: string;
  nameBn: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
  icon: string;
}

export interface Product {
  id: string;
  name: string;
  nameBn: string;
  slug: string;
  description: string;
  price: number;
  oldPrice?: number;
  unit: string;
  categorySlug: string;
  categoryName: string;
  image: string;
  rating: number;
  reviews: number;
  stock: number;
  isFeatured: boolean;
  isOrganic: boolean;
  badge?: string;
  origin: string;
  sellerName?: string;
}

export type OrderStatus = "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
export type UserRole = "CUSTOMER" | "SELLER" | "ADMIN" | "SUPER_ADMIN";
export type CourierProvider = "PATHAO" | "REDX";
export type ShipmentStatus = "PENDING" | "BOOKED" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "RETURNED";
