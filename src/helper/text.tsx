import {
  Boxes,
  Building2,
  ChartColumnStacked,
  Dices,
  Home,
  ShoppingBag,
  ShoppingCart,
  Users,
  Wallet,
  Warehouse,
} from "lucide-react";

export const emailRegex =
  /^(?!.*\.\.)(?!.*\.$)(?!^\.)(?!^@)(?!.*\.@)(?!^[a-zA-Z0-9-]*-$)(?!^[a-zA-Z0-9.-]+@-[a-zA-Z0-9.-]+)([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,3}$/;

export const passwordRegex =
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@$!%*?&#])[A-Za-z0-9@$!%*?&#]+$/;

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
export type TagConfig = ApiTags[] | Record<HttpMethod | "default", ApiTags[]>;

export const tagMapping: Record<string, TagConfig> = {
  Auth: ["AUTH"],
};

export type ApiTags = "AUTH" | "GET-OTP";

export const acceptMap: Record<string, string[]> = {
  image: ["image/*"],
  video: ["video/*"],
  audio: ["audio/*"],
  text: ["text/*"],
  application: ["application/*"],
  pdf: ["application/pdf"],
  word: [
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  excel: [
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  powerpoint: [
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  zip: ["application/zip", "application/x-rar-compressed"],
  json: ["application/json"],
  xml: ["application/xml", "text/xml"],
};

export const menuItems = [
  {
    title: "Main",
    items: [
      {
        icon: <ShoppingBag />,
        label: "Create Sale",
        navigate: "create-sale",
      },
      {
        icon: <Home />,
        label: "Dashboard",
        navigate: "dashboard",
      },

      {
        icon: <Users />,
        label: "Customers",
        navigate: "customers",
      },
      {
        icon: <Dices />,
        label: "Brand",
        navigate: "brand",
      },
      {
        icon: <ChartColumnStacked />,
        label: "Category",
        navigate: "category",
      },
      {
        icon: <Boxes />,
        label: "Products",
        navigate: "products",
        // subItems: [
        //   { label: "Products", navigate: "products" },
        //   { label: "Inventory", navigate: "inventory" },
        //   { label: "Stock", navigate: "stock" },
        // ],
      },
      {
        icon: <ShoppingCart />,
        label: "Purchasing",
        navigate: "purchase-orders",
        // subItems: [
        //   { label: "Customer Orders", navigate: "customer-orders" },
        //   { label: "Purchase Orders", navigate: "purchase-orders" },
        //   { label: "Returning Orders", navigate: "returning-orders" },
        // ],
      },
      {
        icon: <Warehouse />,
        label: "Branches",
        navigate: "branches",
      },
      {
        icon: <Building2 />,
        label: "Suppliers",
        navigate: "suppliers",
      },
      {
        icon: <Wallet />,
        label: "Accounts",
        navigate: "accounts",
      },
    ],
  },
];
