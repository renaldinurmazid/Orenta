import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\BookingController::index
* @see app/Http/Controllers/Merchant/BookingController.php:33
* @route '/bookings'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/bookings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\BookingController::index
* @see app/Http/Controllers/Merchant/BookingController.php:33
* @route '/bookings'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\BookingController::index
* @see app/Http/Controllers/Merchant/BookingController.php:33
* @route '/bookings'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::index
* @see app/Http/Controllers/Merchant/BookingController.php:33
* @route '/bookings'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::index
* @see app/Http/Controllers/Merchant/BookingController.php:33
* @route '/bookings'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::index
* @see app/Http/Controllers/Merchant/BookingController.php:33
* @route '/bookings'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::index
* @see app/Http/Controllers/Merchant/BookingController.php:33
* @route '/bookings'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Merchant\BookingController::create
* @see app/Http/Controllers/Merchant/BookingController.php:72
* @route '/bookings/create'
*/
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/bookings/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\BookingController::create
* @see app/Http/Controllers/Merchant/BookingController.php:72
* @route '/bookings/create'
*/
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\BookingController::create
* @see app/Http/Controllers/Merchant/BookingController.php:72
* @route '/bookings/create'
*/
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::create
* @see app/Http/Controllers/Merchant/BookingController.php:72
* @route '/bookings/create'
*/
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::create
* @see app/Http/Controllers/Merchant/BookingController.php:72
* @route '/bookings/create'
*/
const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::create
* @see app/Http/Controllers/Merchant/BookingController.php:72
* @route '/bookings/create'
*/
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::create
* @see app/Http/Controllers/Merchant/BookingController.php:72
* @route '/bookings/create'
*/
createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

create.form = createForm

/**
* @see \App\Http\Controllers\Merchant\BookingController::store
* @see app/Http/Controllers/Merchant/BookingController.php:126
* @route '/bookings'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/bookings',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\BookingController::store
* @see app/Http/Controllers/Merchant/BookingController.php:126
* @route '/bookings'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\BookingController::store
* @see app/Http/Controllers/Merchant/BookingController.php:126
* @route '/bookings'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::store
* @see app/Http/Controllers/Merchant/BookingController.php:126
* @route '/bookings'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::store
* @see app/Http/Controllers/Merchant/BookingController.php:126
* @route '/bookings'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\BookingController::show
* @see app/Http/Controllers/Merchant/BookingController.php:185
* @route '/bookings/{booking}'
*/
export const show = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/bookings/{booking}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\BookingController::show
* @see app/Http/Controllers/Merchant/BookingController.php:185
* @route '/bookings/{booking}'
*/
show.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return show.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\BookingController::show
* @see app/Http/Controllers/Merchant/BookingController.php:185
* @route '/bookings/{booking}'
*/
show.get = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::show
* @see app/Http/Controllers/Merchant/BookingController.php:185
* @route '/bookings/{booking}'
*/
show.head = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::show
* @see app/Http/Controllers/Merchant/BookingController.php:185
* @route '/bookings/{booking}'
*/
const showForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::show
* @see app/Http/Controllers/Merchant/BookingController.php:185
* @route '/bookings/{booking}'
*/
showForm.get = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::show
* @see app/Http/Controllers/Merchant/BookingController.php:185
* @route '/bookings/{booking}'
*/
showForm.head = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Merchant\BookingController::status
* @see app/Http/Controllers/Merchant/BookingController.php:292
* @route '/bookings/{booking}/status'
*/
export const status = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: status.url(args, options),
    method: 'patch',
})

status.definition = {
    methods: ["patch"],
    url: '/bookings/{booking}/status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Merchant\BookingController::status
* @see app/Http/Controllers/Merchant/BookingController.php:292
* @route '/bookings/{booking}/status'
*/
status.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return status.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\BookingController::status
* @see app/Http/Controllers/Merchant/BookingController.php:292
* @route '/bookings/{booking}/status'
*/
status.patch = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: status.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::status
* @see app/Http/Controllers/Merchant/BookingController.php:292
* @route '/bookings/{booking}/status'
*/
const statusForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: status.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::status
* @see app/Http/Controllers/Merchant/BookingController.php:292
* @route '/bookings/{booking}/status'
*/
statusForm.patch = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: status.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

status.form = statusForm

/**
* @see \App\Http\Controllers\Merchant\BookingController::assignVehicle
* @see app/Http/Controllers/Merchant/BookingController.php:313
* @route '/bookings/{booking}/assign-vehicle'
*/
export const assignVehicle = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: assignVehicle.url(args, options),
    method: 'post',
})

assignVehicle.definition = {
    methods: ["post"],
    url: '/bookings/{booking}/assign-vehicle',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\BookingController::assignVehicle
* @see app/Http/Controllers/Merchant/BookingController.php:313
* @route '/bookings/{booking}/assign-vehicle'
*/
assignVehicle.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return assignVehicle.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\BookingController::assignVehicle
* @see app/Http/Controllers/Merchant/BookingController.php:313
* @route '/bookings/{booking}/assign-vehicle'
*/
assignVehicle.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: assignVehicle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::assignVehicle
* @see app/Http/Controllers/Merchant/BookingController.php:313
* @route '/bookings/{booking}/assign-vehicle'
*/
const assignVehicleForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignVehicle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\BookingController::assignVehicle
* @see app/Http/Controllers/Merchant/BookingController.php:313
* @route '/bookings/{booking}/assign-vehicle'
*/
assignVehicleForm.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignVehicle.url(args, options),
    method: 'post',
})

assignVehicle.form = assignVehicleForm

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::invoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:22
* @route '/bookings/{booking}/invoice'
*/
export const invoice = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: invoice.url(args, options),
    method: 'get',
})

invoice.definition = {
    methods: ["get","head"],
    url: '/bookings/{booking}/invoice',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::invoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:22
* @route '/bookings/{booking}/invoice'
*/
invoice.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return invoice.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::invoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:22
* @route '/bookings/{booking}/invoice'
*/
invoice.get = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: invoice.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::invoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:22
* @route '/bookings/{booking}/invoice'
*/
invoice.head = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: invoice.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::invoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:22
* @route '/bookings/{booking}/invoice'
*/
const invoiceForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::invoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:22
* @route '/bookings/{booking}/invoice'
*/
invoiceForm.get = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::invoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:22
* @route '/bookings/{booking}/invoice'
*/
invoiceForm.head = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

invoice.form = invoiceForm

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::sendInvoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:39
* @route '/bookings/{booking}/invoice/send'
*/
export const sendInvoice = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendInvoice.url(args, options),
    method: 'post',
})

sendInvoice.definition = {
    methods: ["post"],
    url: '/bookings/{booking}/invoice/send',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::sendInvoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:39
* @route '/bookings/{booking}/invoice/send'
*/
sendInvoice.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return sendInvoice.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::sendInvoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:39
* @route '/bookings/{booking}/invoice/send'
*/
sendInvoice.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendInvoice.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::sendInvoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:39
* @route '/bookings/{booking}/invoice/send'
*/
const sendInvoiceForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: sendInvoice.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\InvoiceController::sendInvoice
* @see app/Http/Controllers/Merchant/InvoiceController.php:39
* @route '/bookings/{booking}/invoice/send'
*/
sendInvoiceForm.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: sendInvoice.url(args, options),
    method: 'post',
})

sendInvoice.form = sendInvoiceForm

const bookings = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    status: Object.assign(status, status),
    assignVehicle: Object.assign(assignVehicle, assignVehicle),
    invoice: Object.assign(invoice, invoice),
    sendInvoice: Object.assign(sendInvoice, sendInvoice),
}

export default bookings