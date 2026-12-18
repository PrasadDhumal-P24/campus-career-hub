export const TYPES = ["Internship", "Full-time", "Part-time"];
export const MODES = ["On-site", "Remote", "Hybrid"];
export const DOMAINS = [
  "Software & IT", "Data", "Design", "Marketing", "Finance & Accounts",
  "Sales", "HR", "Content & Media", "Teaching", "Operations"
];

const photo = (id, width = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

// Royalty-free Unsplash photos. If one looks wrong, replace its id here.
export const IMG = {
  hero: "/images/hero.webp", // local file in Client/public/images (fast, never breaks)
  students: photo("1522202176988-66273c2fd55f"),
  campus: photo("1541339907198-e08756dedf3f"),
  team: photo("1521737604893-d14cc237f11d"),
  office: photo("1556761175-5973dc0f32e7"),
  professional: photo("1573496359142-b8d87734a5a2"),
  desk: photo("1454165804606-c3d57bc86b40"),
  meeting: photo("1517048676732-d65bc937f952")
};
