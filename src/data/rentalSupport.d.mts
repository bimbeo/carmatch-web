export const cleaningPolicy: string;
export const insurancePolicy: string;
export const lostItemPolicy: string;
export const supportGuides: readonly { slug: string; title: string; text: string }[];
export function scheduleAfterArticle(post?: { categories?: string[]; slug: { current: string } } | null): boolean;
