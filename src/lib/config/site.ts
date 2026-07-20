export const siteConfig = {
  name: "سوق المعدات",
  internalName: "Heavy Equipment Marketplace Egypt",
  description: "منصة مصرية متخصصة لبيع المعدات الثقيلة وطلبات قطع الغيار والخدمات الصناعية.",
  shortDescription: "بيع معداتك أو اطلب القطعة اللي محتاجها في مكان واحد.",
  currency: "EGP",
  brand: {
    mark: "/brand/logo-mark.svg",
    horizontal: "/brand/logo-horizontal.svg",
    ogImage: "/og-cover.png",
    themeColor: "#101d2b",
  },
  navigation: [
    { label: "سوق المعدات", href: "/marketplace" },
    { label: "طلبات السوق", href: "/wanted-requests" },
  ],
} as const;
