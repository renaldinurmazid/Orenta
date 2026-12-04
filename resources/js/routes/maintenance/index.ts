import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::index
* @see app/Http/Controllers/Merchant/MaintenanceController.php:33
* @route '/maintenance'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/maintenance',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::index
* @see app/Http/Controllers/Merchant/MaintenanceController.php:33
* @route '/maintenance'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::index
* @see app/Http/Controllers/Merchant/MaintenanceController.php:33
* @route '/maintenance'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::index
* @see app/Http/Controllers/Merchant/MaintenanceController.php:33
* @route '/maintenance'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::index
* @see app/Http/Controllers/Merchant/MaintenanceController.php:33
* @route '/maintenance'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::index
* @see app/Http/Controllers/Merchant/MaintenanceController.php:33
* @route '/maintenance'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::index
* @see app/Http/Controllers/Merchant/MaintenanceController.php:33
* @route '/maintenance'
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
* @see \App\Http\Controllers\Merchant\MaintenanceController::store
* @see app/Http/Controllers/Merchant/MaintenanceController.php:55
* @route '/maintenance'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/maintenance',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::store
* @see app/Http/Controllers/Merchant/MaintenanceController.php:55
* @route '/maintenance'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::store
* @see app/Http/Controllers/Merchant/MaintenanceController.php:55
* @route '/maintenance'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::store
* @see app/Http/Controllers/Merchant/MaintenanceController.php:55
* @route '/maintenance'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::store
* @see app/Http/Controllers/Merchant/MaintenanceController.php:55
* @route '/maintenance'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::update
* @see app/Http/Controllers/Merchant/MaintenanceController.php:97
* @route '/maintenance/{record}'
*/
export const update = (args: { record: number | { id: number } } | [record: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/maintenance/{record}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::update
* @see app/Http/Controllers/Merchant/MaintenanceController.php:97
* @route '/maintenance/{record}'
*/
update.url = (args: { record: number | { id: number } } | [record: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { record: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { record: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            record: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        record: typeof args.record === 'object'
        ? args.record.id
        : args.record,
    }

    return update.definition.url
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::update
* @see app/Http/Controllers/Merchant/MaintenanceController.php:97
* @route '/maintenance/{record}'
*/
update.patch = (args: { record: number | { id: number } } | [record: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::update
* @see app/Http/Controllers/Merchant/MaintenanceController.php:97
* @route '/maintenance/{record}'
*/
const updateForm = (args: { record: number | { id: number } } | [record: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\MaintenanceController::update
* @see app/Http/Controllers/Merchant/MaintenanceController.php:97
* @route '/maintenance/{record}'
*/
updateForm.patch = (args: { record: number | { id: number } } | [record: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

const maintenance = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
}

export default maintenance