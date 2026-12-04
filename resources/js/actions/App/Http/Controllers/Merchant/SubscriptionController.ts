import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:25
* @route '/billing'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/billing',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:25
* @route '/billing'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:25
* @route '/billing'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:25
* @route '/billing'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:25
* @route '/billing'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:25
* @route '/billing'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:25
* @route '/billing'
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
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:48
* @route '/billing/invoices'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/billing/invoices',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:48
* @route '/billing/invoices'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:48
* @route '/billing/invoices'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:48
* @route '/billing/invoices'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:48
* @route '/billing/invoices'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::uploadProof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:59
* @route '/billing/invoices/{invoice}/proof'
*/
export const uploadProof = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadProof.url(args, options),
    method: 'post',
})

uploadProof.definition = {
    methods: ["post"],
    url: '/billing/invoices/{invoice}/proof',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::uploadProof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:59
* @route '/billing/invoices/{invoice}/proof'
*/
uploadProof.url = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return uploadProof.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::uploadProof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:59
* @route '/billing/invoices/{invoice}/proof'
*/
uploadProof.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadProof.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::uploadProof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:59
* @route '/billing/invoices/{invoice}/proof'
*/
const uploadProofForm = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: uploadProof.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::uploadProof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:59
* @route '/billing/invoices/{invoice}/proof'
*/
uploadProofForm.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: uploadProof.url(args, options),
    method: 'post',
})

uploadProof.form = uploadProofForm

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::proof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/proof'
*/
export const proof = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proof.url(args, options),
    method: 'get',
})

proof.definition = {
    methods: ["get","head"],
    url: '/billing/invoices/{invoice}/proof',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::proof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/proof'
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
* @see \App\Http\Controllers\Merchant\SubscriptionController::proof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/proof'
*/
proof.get = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::proof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/proof'
*/
proof.head = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: proof.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::proof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/proof'
*/
const proofForm = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::proof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/proof'
*/
proofForm.get = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: proof.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::proof
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/proof'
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

const SubscriptionController = { index, store, uploadProof, proof }

export default SubscriptionController