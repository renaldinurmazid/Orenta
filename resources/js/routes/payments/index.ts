import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\PaymentController::store
* @see app/Http/Controllers/Merchant/PaymentController.php:19
* @route '/bookings/{booking}/payments'
*/
export const store = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/bookings/{booking}/payments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentController::store
* @see app/Http/Controllers/Merchant/PaymentController.php:19
* @route '/bookings/{booking}/payments'
*/
store.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentController::store
* @see app/Http/Controllers/Merchant/PaymentController.php:19
* @route '/bookings/{booking}/payments'
*/
store.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::store
* @see app/Http/Controllers/Merchant/PaymentController.php:19
* @route '/bookings/{booking}/payments'
*/
const storeForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::store
* @see app/Http/Controllers/Merchant/PaymentController.php:19
* @route '/bookings/{booking}/payments'
*/
storeForm.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\PaymentController::confirm
* @see app/Http/Controllers/Merchant/PaymentController.php:35
* @route '/payments/{payment}/confirm'
*/
export const confirm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

confirm.definition = {
    methods: ["post"],
    url: '/payments/{payment}/confirm',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentController::confirm
* @see app/Http/Controllers/Merchant/PaymentController.php:35
* @route '/payments/{payment}/confirm'
*/
confirm.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { payment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            payment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        payment: typeof args.payment === 'object'
        ? args.payment.id
        : args.payment,
    }

    return confirm.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentController::confirm
* @see app/Http/Controllers/Merchant/PaymentController.php:35
* @route '/payments/{payment}/confirm'
*/
confirm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::confirm
* @see app/Http/Controllers/Merchant/PaymentController.php:35
* @route '/payments/{payment}/confirm'
*/
const confirmForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::confirm
* @see app/Http/Controllers/Merchant/PaymentController.php:35
* @route '/payments/{payment}/confirm'
*/
confirmForm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

confirm.form = confirmForm

/**
* @see \App\Http\Controllers\Merchant\PaymentController::reject
* @see app/Http/Controllers/Merchant/PaymentController.php:44
* @route '/payments/{payment}/reject'
*/
export const reject = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reject.url(args, options),
    method: 'post',
})

reject.definition = {
    methods: ["post"],
    url: '/payments/{payment}/reject',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentController::reject
* @see app/Http/Controllers/Merchant/PaymentController.php:44
* @route '/payments/{payment}/reject'
*/
reject.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { payment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            payment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        payment: typeof args.payment === 'object'
        ? args.payment.id
        : args.payment,
    }

    return reject.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentController::reject
* @see app/Http/Controllers/Merchant/PaymentController.php:44
* @route '/payments/{payment}/reject'
*/
reject.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reject.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::reject
* @see app/Http/Controllers/Merchant/PaymentController.php:44
* @route '/payments/{payment}/reject'
*/
const rejectForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reject.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::reject
* @see app/Http/Controllers/Merchant/PaymentController.php:44
* @route '/payments/{payment}/reject'
*/
rejectForm.post = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reject.url(args, options),
    method: 'post',
})

reject.form = rejectForm

/**
* @see \App\Http\Controllers\Merchant\PaymentController::proof
* @see app/Http/Controllers/Merchant/PaymentController.php:73
* @route '/payments/{payment}/proof'
*/
export const proof = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proof.url(args, options),
    method: 'get',
})

proof.definition = {
    methods: ["get","head"],
    url: '/payments/{payment}/proof',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentController::proof
* @see app/Http/Controllers/Merchant/PaymentController.php:73
* @route '/payments/{payment}/proof'
*/
proof.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { payment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            payment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        payment: typeof args.payment === 'object'
        ? args.payment.id
        : args.payment,
    }

    return proof.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentController::proof
* @see app/Http/Controllers/Merchant/PaymentController.php:73
* @route '/payments/{payment}/proof'
*/
proof.get = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::proof
* @see app/Http/Controllers/Merchant/PaymentController.php:73
* @route '/payments/{payment}/proof'
*/
proof.head = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: proof.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::proof
* @see app/Http/Controllers/Merchant/PaymentController.php:73
* @route '/payments/{payment}/proof'
*/
const proofForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::proof
* @see app/Http/Controllers/Merchant/PaymentController.php:73
* @route '/payments/{payment}/proof'
*/
proofForm.get = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::proof
* @see app/Http/Controllers/Merchant/PaymentController.php:73
* @route '/payments/{payment}/proof'
*/
proofForm.head = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

proof.form = proofForm

/**
* @see \App\Http\Controllers\Merchant\PaymentController::refund
* @see app/Http/Controllers/Merchant/PaymentController.php:55
* @route '/bookings/{booking}/refunds'
*/
export const refund = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refund.url(args, options),
    method: 'post',
})

refund.definition = {
    methods: ["post"],
    url: '/bookings/{booking}/refunds',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentController::refund
* @see app/Http/Controllers/Merchant/PaymentController.php:55
* @route '/bookings/{booking}/refunds'
*/
refund.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return refund.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentController::refund
* @see app/Http/Controllers/Merchant/PaymentController.php:55
* @route '/bookings/{booking}/refunds'
*/
refund.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refund.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::refund
* @see app/Http/Controllers/Merchant/PaymentController.php:55
* @route '/bookings/{booking}/refunds'
*/
const refundForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: refund.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentController::refund
* @see app/Http/Controllers/Merchant/PaymentController.php:55
* @route '/bookings/{booking}/refunds'
*/
refundForm.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: refund.url(args, options),
    method: 'post',
})

refund.form = refundForm

const payments = {
    store: Object.assign(store, store),
    confirm: Object.assign(confirm, confirm),
    reject: Object.assign(reject, reject),
    proof: Object.assign(proof, proof),
    refund: Object.assign(refund, refund),
}

export default payments