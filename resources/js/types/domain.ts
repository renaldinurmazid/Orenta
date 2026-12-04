export type TimeValue = { iso: string; local: string };

export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

export type PublicStore = {
    name: string;
    logo: string | null;
    code: string;
    whatsapp: string | null;
    phone: string | null;
    address: string | null;
    timezone: string;
    rental_terms: string | null;
};

export type MerchantShared = {
    tenant: {
        name: string;
        store_code: string;
        timezone: string;
        portal_url: string;
    };
    role: 'owner' | 'admin' | 'staff' | 'driver';
    can_manage: boolean;
    /** Suspended for non-payment: only the subscription page is available. */
    locked: boolean;
    subscription: {
        status: 'trial' | 'active' | 'suspended' | 'inactive';
        days_left: number | null;
        invoice_status: 'unpaid' | 'pending' | null;
    } | null;
};

export type Vehicle = {
    id: number;
    name: string;
    brand: string | null;
    model: string | null;
    year: number | null;
    registration_number: string;
    category: string | null;
    transmission: 'manual' | 'automatic';
    fuel_type: 'petrol' | 'diesel' | 'electric';
    seats: number;
    luggage: number;
    features: string[];
    description: string | null;
    price_per_day: number;
    driver_price_per_day: number | null;
    deposit_amount: number;
    self_drive_allowed: boolean;
    buffer_minutes: number;
    status: 'active' | 'inactive';
    photo: string | null;
    photos: { id: number; url: string }[];
};

export type Quote = {
    days: number;
    unit_price: number;
    rent_amount: number;
    addons: {
        addon_id: number;
        name: string;
        quantity: number;
        price: number;
        total: number;
    }[];
    addons_amount: number;
    delivery_fee: number;
    discount: number;
    total_amount: number;
    required_payment: number;
    deposit_amount: number;
};

export type Addon = {
    id: number;
    name: string;
    price: number;
    pricing_type: 'fixed' | 'per_day';
};

export const transmissionLabel = { manual: 'Manual', automatic: 'Matic' };
export const fuelLabel = {
    petrol: 'Bensin',
    diesel: 'Diesel',
    electric: 'Listrik',
};
export const pickupLabel: Record<string, string> = {
    pool: 'Ambil di pool',
    airport: 'Bandara',
    delivery: 'Diantar ke alamat',
};
