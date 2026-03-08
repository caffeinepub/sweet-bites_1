export const WHATSAPP_NUMBER = "2347038903718";

export const CATEGORY_LABELS: Record<string, string> = {
  cake: "Cakes",
  tigerNutJuice: "Tiger Nut Juice",
  smallChops: "Small Chops",
  snacks: "Snacks",
};

export const CATEGORY_OPTIONS = [
  { value: "cake", label: "Cake" },
  { value: "tigerNutJuice", label: "Tiger Nut Juice" },
  { value: "smallChops", label: "Small Chops" },
  { value: "snacks", label: "Snacks" },
] as const;

export const FILTER_TABS = [
  { value: "all", label: "All" },
  { value: "cake", label: "Cakes" },
  { value: "tigerNutJuice", label: "Tiger Nut Juice" },
  { value: "smallChops", label: "Small Chops" },
  { value: "snacks", label: "Snacks" },
] as const;
