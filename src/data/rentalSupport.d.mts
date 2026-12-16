export const cleaningPolicy: string;
export const insurancePolicy: string;
export const lostItemPolicy: string;
export const supportGuides: readonly { slug: string; title: string; text: string }[];
export const policyGuides: typeof supportGuides;
export function scheduleAfterArticle(post?: { categories?: string[]; slug: { current: string } } | null): boolean;
