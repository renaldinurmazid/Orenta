/**
 * Public portal URLs always carry the store code (`?store=KODE`) so every page
 * keeps its tenant context. The code only selects the storefront; the backend
 * validates it on each request.
 */
export function portalUrl(
    path: string,
    store: string,
    params: Record<string, string | number | null | undefined> = {},
): string {
    const query = new URLSearchParams({ store });

    Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            query.set(key, String(value));
        }
    });

    return `${path}?${query.toString()}`;
}
