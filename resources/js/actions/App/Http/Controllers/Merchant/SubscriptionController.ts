import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:30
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
* @see app/Http/Controllers/Merchant/SubscriptionController.php:30
* @route '/billing'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:30
* @route '/billing'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:30
* @route '/billing'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:30
* @route '/billing'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:30
* @route '/billing'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::index
* @see app/Http/Controllers/Merchant/SubscriptionController.php:30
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
* @see app/Http/Controllers/Merchant/SubscriptionController.php:61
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
* @see app/Http/Controllers/Merchant/SubscriptionController.php:61
* @route '/billing/invoices'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:61
* @route '/billing/invoices'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:61
* @route '/billing/invoices'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::store
* @see app/Http/Controllers/Merchant/SubscriptionController.php:61
* @route '/billing/invoices'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::pay
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/pay'
*/
export const pay = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(args, options),
    method: 'post',
})

pay.definition = {
    methods: ["post"],
    url: '/billing/invoices/{invoice}/pay',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::pay
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/pay'
*/
pay.url = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return pay.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::pay
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/pay'
*/
pay.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::pay
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/pay'
*/
const payForm = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: pay.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::pay
* @see app/Http/Controllers/Merchant/SubscriptionController.php:72
* @route '/billing/invoices/{invoice}/pay'
*/
payForm.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: pay.url(args, options),
    method: 'post',
})

pay.form = payForm

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::refresh
* @see app/Http/Controllers/Merchant/SubscriptionController.php:77
* @route '/billing/invoices/{invoice}/refresh'
*/
export const refresh = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refresh.url(args, options),
    method: 'post',
})

refresh.definition = {
    methods: ["post"],
    url: '/billing/invoices/{invoice}/refresh',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::refresh
* @see app/Http/Controllers/Merchant/SubscriptionController.php:77
* @route '/billing/invoices/{invoice}/refresh'
*/
refresh.url = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return refresh.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::refresh
* @see app/Http/Controllers/Merchant/SubscriptionController.php:77
* @route '/billing/invoices/{invoice}/refresh'
*/
refresh.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refresh.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::refresh
* @see app/Http/Controllers/Merchant/SubscriptionController.php:77
* @route '/billing/invoices/{invoice}/refresh'
*/
const refreshForm = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: refresh.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\SubscriptionController::refresh
* @see app/Http/Controllers/Merchant/SubscriptionController.php:77
* @route '/billing/invoices/{invoice}/refresh'
*/
refreshForm.post = (args: { invoice: number | { id: number } } | [invoice: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: refresh.url(args, options),
    method: 'post',
})

refresh.form = refreshForm

const SubscriptionController = { index, store, pay, refresh }

export default SubscriptionController