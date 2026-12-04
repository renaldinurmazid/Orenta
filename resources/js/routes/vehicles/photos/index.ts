import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
export const store = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/vehicles/{vehicle}/photos',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
store.url = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
store.post = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
const storeForm = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
storeForm.post = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
export const destroy = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/vehicles/{vehicle}/photos/{photo}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
destroy.url = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            vehicle: args[0],
            photo: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        vehicle: typeof args.vehicle === 'object'
        ? args.vehicle.id
        : args.vehicle,
        photo: typeof args.photo === 'object'
        ? args.photo.id
        : args.photo,
    }

    return destroy.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
destroy.delete = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
const destroyForm = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
destroyForm.delete = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const photos = {
    store: Object.assign(store, store),
    destroy: Object.assign(destroy, destroy),
}

export default photos