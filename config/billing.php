<?php

return [
    // Monthly subscription price in rupiah.
    'price' => 110_000,

    // Free trial that starts when a store is created.
    'trial_days' => 14,

    // How many days before a period ends the next monthly invoice is issued.
    'invoice_lead_days' => 7,

    // WhatsApp reminders to the store owner: how many days before a trial or
    // paid period ends, and between which hours (store timezone) they may go out.
    'reminder_days' => [7, 3, 1, 0],
    'reminder_hours' => [8, 20],
];
