<?php

return [
    // From the Midtrans dashboard: Settings > Access Keys. Sandbox keys start with "SB-".
    'server_key' => env('MIDTRANS_SERVER_KEY'),

    'is_production' => (bool) env('MIDTRANS_IS_PRODUCTION', false),

    // Comma separated Snap channel codes, for example "other_qris,gopay,bca_va".
    // Empty shows every channel that is active in the Midtrans dashboard.
    'enabled_payments' => array_values(array_filter(array_map('trim', explode(',', (string) env('MIDTRANS_ENABLED_PAYMENTS', ''))))),

    // How long one payment page stays usable.
    'expiry_hours' => 24,

    'timeout' => 15,
];
