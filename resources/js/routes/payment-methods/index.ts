import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::index
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:20
* @route '/payment-methods'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/payment-methods',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::index
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:20
* @route '/payment-methods'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::index
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:20
* @route '/payment-methods'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::index
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:20
* @route '/payment-methods'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::index
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:20
* @route '/payment-methods'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::index
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:20
* @route '/payment-methods'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::index
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:20
* @route '/payment-methods'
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
* @see \App\Http\Controllers\Merchant\PaymentMethodController::store
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:29
* @route '/payment-methods'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/payment-methods',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::store
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:29
* @route '/payment-methods'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::store
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:29
* @route '/payment-methods'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::store
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:29
* @route '/payment-methods'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::store
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:29
* @route '/payment-methods'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::update
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:49
* @route '/payment-methods/{method}'
*/
export const update = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/payment-methods/{method}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::update
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:49
* @route '/payment-methods/{method}'
*/
update.url = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { method: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { method: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            method: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        method: typeof args.method === 'object'
        ? args.method.id
        : args.method,
    }

    return update.definition.url
            .replace('{method}', parsedArgs.method.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::update
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:49
* @route '/payment-methods/{method}'
*/
update.put = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::update
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:49
* @route '/payment-methods/{method}'
*/
const updateForm = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::update
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:49
* @route '/payment-methods/{method}'
*/
updateForm.put = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::destroy
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:78
* @route '/payment-methods/{method}'
*/
export const destroy = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/payment-methods/{method}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::destroy
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:78
* @route '/payment-methods/{method}'
*/
destroy.url = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { method: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { method: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            method: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        method: typeof args.method === 'object'
        ? args.method.id
        : args.method,
    }

    return destroy.definition.url
            .replace('{method}', parsedArgs.method.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::destroy
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:78
* @route '/payment-methods/{method}'
*/
destroy.delete = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::destroy
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:78
* @route '/payment-methods/{method}'
*/
const destroyForm = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\PaymentMethodController::destroy
* @see app/Http/Controllers/Merchant/PaymentMethodController.php:78
* @route '/payment-methods/{method}'
*/
destroyForm.delete = (args: { method: number | { id: number } } | [method: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const paymentMethods = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default paymentMethods