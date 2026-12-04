/**
 * Preview of the store code derived from a store name. The backend generates the
 * real one; keep in step with app/Support/StoreCode.php.
 */
export function toStoreCode(name: string): string {
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 30)
        .replace(/-+$/, '');
}
