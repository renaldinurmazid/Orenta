import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\SubscriptionController::index
* @see app/Http/Controllers/Admin/SubscriptionController.php:25
* @route '/admin/subscriptions'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/subscriptions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::index
* @see app/Http/Controllers/Admin/SubscriptionController.php:25
* @route '/admin/subscriptions'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::index
* @see app/Http/Controllers/Admin/SubscriptionController.php:25
* @route '/admin/subscriptions'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::index
* @see app/Http/Controllers/Admin/SubscriptionController.php:25
* @route '/admin/subscriptions'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::index
* @see app/Http/Controllers/Admin/SubscriptionController.php:25
* @route '/admin/subscriptions'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::index
* @see app/Http/Controllers/Admin/SubscriptionController.php:25
* @route '/admin/subscriptions'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::index
* @see app/Http/Controllers/Admin/SubscriptionController.php:25
* @route '/admin/subscriptions'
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
* @see \App\Http\Controllers\Admin\SubscriptionController::qris
* @see app/Http/Controllers/Admin/SubscriptionController.php:40
* @route '/admin/subscriptions/qris'
*/
export const qris = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: qris.url(options),
    method: 'post',
})

qris.definition = {
    methods: ["post"],
    url: '/admin/subscriptions/qris',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::qris
* @see app/Http/Controllers/Admin/SubscriptionController.php:40
* @route '/admin/subscriptions/qris'
*/
qris.url = (options?: RouteQueryOptions) => {
    return qris.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::qris
* @see app/Http/Controllers/Admin/SubscriptionController.php:40
* @route '/admin/subscriptions/qris'
*/
qris.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: qris.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::qris
* @see app/Http/Controllers/Admin/SubscriptionController.php:40
* @route '/admin/subscriptions/qris'
*/
const qrisForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: qris.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::qris
* @see app/Http/Controllers/Admin/SubscriptionController.php:40
* @route '/admin/subscriptions/qris'
*/
qrisForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: qris.url(options),
    method: 'post',
})

qris.form = qrisForm

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::approve
* @see app/Http/Controllers/Admin/SubscriptionController.php:61
* @route '/admin/subscriptions/{invoice}/approve'
*/
export const approve = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: approve.url(args, options),
    method: 'post',
})

approve.definition = {
    methods: ["post"],
    url: '/admin/subscriptions/{invoice}/approve',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::approve
* @see app/Http/Controllers/Admin/SubscriptionController.php:61
* @route '/admin/subscriptions/{invoice}/approve'
*/
approve.url = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { invoice: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { invoice: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            invoice: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        invoice: typeof args.invoice === 'object'
        ? args.invoice.id
        : args.invoice,
    }

    return approve.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::approve
* @see app/Http/Controllers/Admin/SubscriptionController.php:61
* @route '/admin/subscriptions/{invoice}/approve'
*/
approve.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: approve.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::approve
* @see app/Http/Controllers/Admin/SubscriptionController.php:61
* @route '/admin/subscriptions/{invoice}/approve'
*/
const approveForm = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: approve.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::approve
* @see app/Http/Controllers/Admin/SubscriptionController.php:61
* @route '/admin/subscriptions/{invoice}/approve'
*/
approveForm.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: approve.url(args, options),
    method: 'post',
})

approve.form = approveForm

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::reject
* @see app/Http/Controllers/Admin/SubscriptionController.php:69
* @route '/admin/subscriptions/{invoice}/reject'
*/
export const reject = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reject.url(args, options),
    method: 'post',
})

reject.definition = {
    methods: ["post"],
    url: '/admin/subscriptions/{invoice}/reject',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::reject
* @see app/Http/Controllers/Admin/SubscriptionController.php:69
* @route '/admin/subscriptions/{invoice}/reject'
*/
reject.url = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { invoice: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { invoice: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            invoice: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        invoice: typeof args.invoice === 'object'
        ? args.invoice.id
        : args.invoice,
    }

    return reject.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::reject
* @see app/Http/Controllers/Admin/SubscriptionController.php:69
* @route '/admin/subscriptions/{invoice}/reject'
*/
reject.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reject.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::reject
* @see app/Http/Controllers/Admin/SubscriptionController.php:69
* @route '/admin/subscriptions/{invoice}/reject'
*/
const rejectForm = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reject.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::reject
* @see app/Http/Controllers/Admin/SubscriptionController.php:69
* @route '/admin/subscriptions/{invoice}/reject'
*/
rejectForm.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reject.url(args, options),
    method: 'post',
})

reject.form = rejectForm

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::proof
* @see app/Http/Controllers/Admin/SubscriptionController.php:79
* @route '/admin/subscriptions/{invoice}/proof'
*/
export const proof = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proof.url(args, options),
    method: 'get',
})

proof.definition = {
    methods: ["get","head"],
    url: '/admin/subscriptions/{invoice}/proof',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::proof
* @see app/Http/Controllers/Admin/SubscriptionController.php:79
* @route '/admin/subscriptions/{invoice}/proof'
*/
proof.url = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { invoice: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { invoice: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            invoice: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        invoice: typeof args.invoice === 'object'
        ? args.invoice.id
        : args.invoice,
    }

    return proof.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::proof
* @see app/Http/Controllers/Admin/SubscriptionController.php:79
* @route '/admin/subscriptions/{invoice}/proof'
*/
proof.get = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::proof
* @see app/Http/Controllers/Admin/SubscriptionController.php:79
* @route '/admin/subscriptions/{invoice}/proof'
*/
proof.head = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: proof.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::proof
* @see app/Http/Controllers/Admin/SubscriptionController.php:79
* @route '/admin/subscriptions/{invoice}/proof'
*/
const proofForm = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::proof
* @see app/Http/Controllers/Admin/SubscriptionController.php:79
* @route '/admin/subscriptions/{invoice}/proof'
*/
proofForm.get = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\SubscriptionController::proof
* @see app/Http/Controllers/Admin/SubscriptionController.php:79
* @route '/admin/subscriptions/{invoice}/proof'
*/
proofForm.head = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

proof.form = proofForm

const subscriptions = {
    index: Object.assign(index, index),
    qris: Object.assign(qris, qris),
    approve: Object.assign(approve, approve),
    reject: Object.assign(reject, reject),
    proof: Object.assign(proof, proof),
}

export default subscriptions