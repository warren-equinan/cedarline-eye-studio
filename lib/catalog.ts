export type ServiceCategory = "Examination" | "Eyewear";

export type Service = {
  id: string;
  category: ServiceCategory;
  title: string;
  summary: string;
  minutes: number;
};

export const services: readonly Service[] = [
  {
    id: "eye-exam",
    category: "Examination",
    title: "Comprehensive eye exam",
    summary: "A dedicated appointment to talk through your vision and eye health.",
    minutes: 45,
  },
  {
    id: "frame-fitting",
    category: "Eyewear",
    title: "Frame styling and fitting",
    summary: "Explore frame styles and find a comfortable fit with our studio team.",
    minutes: 30,
  },
  {
    id: "lens-consultation",
    category: "Eyewear",
    title: "Lens consultation",
    summary: "Discuss everyday lens preferences and options for your routine.",
    minutes: 30,
  },
] as const;

export function getService(id: string): Service | undefined {
  return services.find((service) => service.id === id);
}
