import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\VehicleController::index
* @see app/Http/Controllers/Merchant/VehicleController.php:24
* @route '/vehicles'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/vehicles',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::index
* @see app/Http/Controllers/Merchant/VehicleController.php:24
* @route '/vehicles'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::index
* @see app/Http/Controllers/Merchant/VehicleController.php:24
* @route '/vehicles'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::index
* @see app/Http/Controllers/Merchant/VehicleController.php:24
* @route '/vehicles'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::index
* @see app/Http/Controllers/Merchant/VehicleController.php:24
* @route '/vehicles'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::index
* @see app/Http/Controllers/Merchant/VehicleController.php:24
* @route '/vehicles'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::index
* @see app/Http/Controllers/Merchant/VehicleController.php:24
* @route '/vehicles'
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
* @see \App\Http\Controllers\Merchant\VehicleController::create
* @see app/Http/Controllers/Merchant/VehicleController.php:65
* @route '/vehicles/create'
*/
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/vehicles/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::create
* @see app/Http/Controllers/Merchant/VehicleController.php:65
* @route '/vehicles/create'
*/
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::create
* @see app/Http/Controllers/Merchant/VehicleController.php:65
* @route '/vehicles/create'
*/
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::create
* @see app/Http/Controllers/Merchant/VehicleController.php:65
* @route '/vehicles/create'
*/
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::create
* @see app/Http/Controllers/Merchant/VehicleController.php:65
* @route '/vehicles/create'
*/
const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::create
* @see app/Http/Controllers/Merchant/VehicleController.php:65
* @route '/vehicles/create'
*/
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::create
* @see app/Http/Controllers/Merchant/VehicleController.php:65
* @route '/vehicles/create'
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
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:70
* @route '/vehicles'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/vehicles',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:70
* @route '/vehicles'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:70
* @route '/vehicles'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:70
* @route '/vehicles'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::store
* @see app/Http/Controllers/Merchant/VehicleController.php:70
* @route '/vehicles'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Merchant\VehicleController::edit
* @see app/Http/Controllers/Merchant/VehicleController.php:79
* @route '/vehicles/{vehicle}/edit'
*/
export const edit = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/vehicles/{vehicle}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::edit
* @see app/Http/Controllers/Merchant/VehicleController.php:79
* @route '/vehicles/{vehicle}/edit'
*/
edit.url = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return edit.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::edit
* @see app/Http/Controllers/Merchant/VehicleController.php:79
* @route '/vehicles/{vehicle}/edit'
*/
edit.get = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::edit
* @see app/Http/Controllers/Merchant/VehicleController.php:79
* @route '/vehicles/{vehicle}/edit'
*/
edit.head = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::edit
* @see app/Http/Controllers/Merchant/VehicleController.php:79
* @route '/vehicles/{vehicle}/edit'
*/
const editForm = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::edit
* @see app/Http/Controllers/Merchant/VehicleController.php:79
* @route '/vehicles/{vehicle}/edit'
*/
editForm.get = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::edit
* @see app/Http/Controllers/Merchant/VehicleController.php:79
* @route '/vehicles/{vehicle}/edit'
*/
editForm.head = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

edit.form = editForm

/**
* @see \App\Http\Controllers\Merchant\VehicleController::update
* @see app/Http/Controllers/Merchant/VehicleController.php:86
* @route '/vehicles/{vehicle}'
*/
export const update = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/vehicles/{vehicle}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::update
* @see app/Http/Controllers/Merchant/VehicleController.php:86
* @route '/vehicles/{vehicle}'
*/
update.url = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::update
* @see app/Http/Controllers/Merchant/VehicleController.php:86
* @route '/vehicles/{vehicle}'
*/
update.put = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::update
* @see app/Http/Controllers/Merchant/VehicleController.php:86
* @route '/vehicles/{vehicle}'
*/
const updateForm = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::update
* @see app/Http/Controllers/Merchant/VehicleController.php:86
* @route '/vehicles/{vehicle}'
*/
updateForm.put = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:98
* @route '/vehicles/{vehicle}'
*/
export const destroy = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/vehicles/{vehicle}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:98
* @route '/vehicles/{vehicle}'
*/
destroy.url = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:98
* @route '/vehicles/{vehicle}'
*/
destroy.delete = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroy
* @see app/Http/Controllers/Merchant/VehicleController.php:98
* @route '/vehicles/{vehicle}'
*/
const destroyForm = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Merchant/VehicleController.php:98
* @route '/vehicles/{vehicle}'
*/
destroyForm.delete = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

/**
* @see \App\Http\Controllers\Merchant\VehicleController::storePhotos
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
export const storePhotos = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePhotos.url(args, options),
    method: 'post',
})

storePhotos.definition = {
    methods: ["post"],
    url: '/vehicles/{vehicle}/photos',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::storePhotos
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
storePhotos.url = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return storePhotos.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::storePhotos
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
storePhotos.post = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePhotos.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::storePhotos
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
const storePhotosForm = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storePhotos.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::storePhotos
* @see app/Http/Controllers/Merchant/VehicleController.php:112
* @route '/vehicles/{vehicle}/photos'
*/
storePhotosForm.post = (args: { vehicle: number | { id: number } } | [vehicle: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storePhotos.url(args, options),
    method: 'post',
})

storePhotos.form = storePhotosForm

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroyPhoto
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
export const destroyPhoto = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyPhoto.url(args, options),
    method: 'delete',
})

destroyPhoto.definition = {
    methods: ["delete"],
    url: '/vehicles/{vehicle}/photos/{photo}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroyPhoto
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
destroyPhoto.url = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return destroyPhoto.definition.url
            .replace('{vehicle}', parsedArgs.vehicle.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroyPhoto
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
destroyPhoto.delete = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyPhoto.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroyPhoto
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
const destroyPhotoForm = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyPhoto.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\VehicleController::destroyPhoto
* @see app/Http/Controllers/Merchant/VehicleController.php:134
* @route '/vehicles/{vehicle}/photos/{photo}'
*/
destroyPhotoForm.delete = (args: { vehicle: number | { id: number }, photo: number | { id: number } } | [vehicle: number | { id: number }, photo: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyPhoto.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroyPhoto.form = destroyPhotoForm

const VehicleController = { index, create, store, edit, update, destroy, storePhotos, destroyPhoto }

export default VehicleController