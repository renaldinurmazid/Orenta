import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\TenantController::index
* @see app/Http/Controllers/Admin/TenantController.php:29
* @route '/admin/tenants'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/tenants',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\TenantController::index
* @see app/Http/Controllers/Admin/TenantController.php:29
* @route '/admin/tenants'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\TenantController::index
* @see app/Http/Controllers/Admin/TenantController.php:29
* @route '/admin/tenants'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::index
* @see app/Http/Controllers/Admin/TenantController.php:29
* @route '/admin/tenants'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::index
* @see app/Http/Controllers/Admin/TenantController.php:29
* @route '/admin/tenants'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::index
* @see app/Http/Controllers/Admin/TenantController.php:29
* @route '/admin/tenants'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::index
* @see app/Http/Controllers/Admin/TenantController.php:29
* @route '/admin/tenants'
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
* @see \App\Http\Controllers\Admin\TenantController::update
* @see app/Http/Controllers/Admin/TenantController.php:86
* @route '/admin/tenants/{tenant}'
*/
export const update = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/tenants/{tenant}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Admin\TenantController::update
* @see app/Http/Controllers/Admin/TenantController.php:86
* @route '/admin/tenants/{tenant}'
*/
update.url = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { tenant: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { tenant: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            tenant: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        tenant: typeof args.tenant === 'object'
        ? args.tenant.id
        : args.tenant,
    }

    return update.definition.url
            .replace('{tenant}', parsedArgs.tenant.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\TenantController::update
* @see app/Http/Controllers/Admin/TenantController.php:86
* @route '/admin/tenants/{tenant}'
*/
update.patch = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::update
* @see app/Http/Controllers/Admin/TenantController.php:86
* @route '/admin/tenants/{tenant}'
*/
const updateForm = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::update
* @see app/Http/Controllers/Admin/TenantController.php:86
* @route '/admin/tenants/{tenant}'
*/
updateForm.patch = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Admin\TenantController::remind
* @see app/Http/Controllers/Admin/TenantController.php:56
* @route '/admin/tenants/{tenant}/remind'
*/
export const remind = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: remind.url(args, options),
    method: 'post',
})

remind.definition = {
    methods: ["post"],
    url: '/admin/tenants/{tenant}/remind',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\TenantController::remind
* @see app/Http/Controllers/Admin/TenantController.php:56
* @route '/admin/tenants/{tenant}/remind'
*/
remind.url = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { tenant: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { tenant: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            tenant: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        tenant: typeof args.tenant === 'object'
        ? args.tenant.id
        : args.tenant,
    }

    return remind.definition.url
            .replace('{tenant}', parsedArgs.tenant.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\TenantController::remind
* @see app/Http/Controllers/Admin/TenantController.php:56
* @route '/admin/tenants/{tenant}/remind'
*/
remind.post = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: remind.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::remind
* @see app/Http/Controllers/Admin/TenantController.php:56
* @route '/admin/tenants/{tenant}/remind'
*/
const remindForm = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: remind.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\TenantController::remind
* @see app/Http/Controllers/Admin/TenantController.php:56
* @route '/admin/tenants/{tenant}/remind'
*/
remindForm.post = (args: { tenant: number | { id: number } } | [tenant: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: remind.url(args, options),
    method: 'post',
})

remind.form = remindForm

const tenants = {
    index: Object.assign(index, index),
    update: Object.assign(update, update),
    remind: Object.assign(remind, remind),
}

export default tenants