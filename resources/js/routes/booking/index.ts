import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import status14a815 from './status'
/**
* @see \App\Http\Controllers\Booking\PortalController::index
* @see app/Http/Controllers/Booking/PortalController.php:32
* @route '/booking'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/booking',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Booking\PortalController::index
* @see app/Http/Controllers/Booking/PortalController.php:32
* @route '/booking'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\PortalController::index
* @see app/Http/Controllers/Booking/PortalController.php:32
* @route '/booking'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::index
* @see app/Http/Controllers/Booking/PortalController.php:32
* @route '/booking'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::index
* @see app/Http/Controllers/Booking/PortalController.php:32
* @route '/booking'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::index
* @see app/Http/Controllers/Booking/PortalController.php:32
* @route '/booking'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::index
* @see app/Http/Controllers/Booking/PortalController.php:32
* @route '/booking'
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
* @see \App\Http\Controllers\Booking\PortalController::vehicle
* @see app/Http/Controllers/Booking/PortalController.php:87
* @route '/booking/vehicle/{vehicle}'
*/
export const vehicle = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: vehicle.url(args, options),
    method: 'get',
})

vehicle.definition = {
    methods: ["get","head"],
    url: '/booking/vehicle/{vehicle}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Booking\PortalController::vehicle
* @see app/Http/Controllers/Booking/PortalController.php:87
* @route '/booking/vehicle/{vehicle}'
*/
vehicle.url = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { vehicle: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { vehicle: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            vehicle: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        vehicle: typeof args.vehicle === 'object'
        ? args.vehicle.id
        : args.vehicle,
    }

    return vehicle.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\PortalController::vehicle
* @see app/Http/Controllers/Booking/PortalController.php:87
* @route '/booking/vehicle/{vehicle}'
*/
vehicle.get = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: vehicle.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::vehicle
* @see app/Http/Controllers/Booking/PortalController.php:87
* @route '/booking/vehicle/{vehicle}'
*/
vehicle.head = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: vehicle.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::vehicle
* @see app/Http/Controllers/Booking/PortalController.php:87
* @route '/booking/vehicle/{vehicle}'
*/
const vehicleForm = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: vehicle.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::vehicle
* @see app/Http/Controllers/Booking/PortalController.php:87
* @route '/booking/vehicle/{vehicle}'
*/
vehicleForm.get = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: vehicle.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::vehicle
* @see app/Http/Controllers/Booking/PortalController.php:87
* @route '/booking/vehicle/{vehicle}'
*/
vehicleForm.head = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: vehicle.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

vehicle.form = vehicleForm

/**
* @see \App\Http\Controllers\Booking\PortalController::hold
* @see app/Http/Controllers/Booking/PortalController.php:117
* @route '/booking/vehicle/{vehicle}/hold'
*/
export const hold = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: hold.url(args, options),
    method: 'post',
})

hold.definition = {
    methods: ["post"],
    url: '/booking/vehicle/{vehicle}/hold',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Booking\PortalController::hold
* @see app/Http/Controllers/Booking/PortalController.php:117
* @route '/booking/vehicle/{vehicle}/hold'
*/
hold.url = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { vehicle: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { vehicle: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            vehicle: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        vehicle: typeof args.vehicle === 'object'
        ? args.vehicle.id
        : args.vehicle,
    }

    return hold.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\PortalController::hold
* @see app/Http/Controllers/Booking/PortalController.php:117
* @route '/booking/vehicle/{vehicle}/hold'
*/
hold.post = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: hold.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::hold
* @see app/Http/Controllers/Booking/PortalController.php:117
* @route '/booking/vehicle/{vehicle}/hold'
*/
const holdForm = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: hold.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::hold
* @see app/Http/Controllers/Booking/PortalController.php:117
* @route '/booking/vehicle/{vehicle}/hold'
*/
holdForm.post = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: hold.url(args, options),
    method: 'post',
})

hold.form = holdForm

/**
* @see \App\Http\Controllers\Booking\PortalController::checkout
* @see app/Http/Controllers/Booking/PortalController.php:134
* @route '/booking/checkout'
*/
export const checkout = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: checkout.url(options),
    method: 'get',
})

checkout.definition = {
    methods: ["get","head"],
    url: '/booking/checkout',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Booking\PortalController::checkout
* @see app/Http/Controllers/Booking/PortalController.php:134
* @route '/booking/checkout'
*/
checkout.url = (options?: RouteQueryOptions) => {
    return checkout.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\PortalController::checkout
* @see app/Http/Controllers/Booking/PortalController.php:134
* @route '/booking/checkout'
*/
checkout.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: checkout.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::checkout
* @see app/Http/Controllers/Booking/PortalController.php:134
* @route '/booking/checkout'
*/
checkout.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: checkout.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::checkout
* @see app/Http/Controllers/Booking/PortalController.php:134
* @route '/booking/checkout'
*/
const checkoutForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: checkout.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::checkout
* @see app/Http/Controllers/Booking/PortalController.php:134
* @route '/booking/checkout'
*/
checkoutForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: checkout.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::checkout
* @see app/Http/Controllers/Booking/PortalController.php:134
* @route '/booking/checkout'
*/
checkoutForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: checkout.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

checkout.form = checkoutForm

/**
* @see \App\Http\Controllers\Booking\PortalController::store
* @see app/Http/Controllers/Booking/PortalController.php:176
* @route '/booking'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/booking',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Booking\PortalController::store
* @see app/Http/Controllers/Booking/PortalController.php:176
* @route '/booking'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\PortalController::store
* @see app/Http/Controllers/Booking/PortalController.php:176
* @route '/booking'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::store
* @see app/Http/Controllers/Booking/PortalController.php:176
* @route '/booking'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\PortalController::store
* @see app/Http/Controllers/Booking/PortalController.php:176
* @route '/booking'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
export const invoice = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: invoice.url(options),
    method: 'get',
})

invoice.definition = {
    methods: ["get","head"],
    url: '/booking/invoice',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
invoice.url = (options?: RouteQueryOptions) => {
    return invoice.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
invoice.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: invoice.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
invoice.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: invoice.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
const invoiceForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
invoiceForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
invoiceForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

invoice.form = invoiceForm

/**
* @see \App\Http\Controllers\Booking\StatusController::status
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
export const status = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: status.url(options),
    method: 'get',
})

status.definition = {
    methods: ["get","head"],
    url: '/booking/status',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Booking\StatusController::status
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
status.url = (options?: RouteQueryOptions) => {
    return status.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\StatusController::status
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
status.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: status.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::status
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
status.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: status.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::status
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
const statusForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: status.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::status
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
statusForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: status.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::status
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
statusForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: status.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

status.form = statusForm

const booking = {
    index: Object.assign(index, index),
    vehicle: Object.assign(vehicle, vehicle),
    hold: Object.assign(hold, hold),
    checkout: Object.assign(checkout, checkout),
    store: Object.assign(store, store),
    invoice: Object.assign(invoice, invoice),
    status: Object.assign(status, status14a815),
}

export default booking