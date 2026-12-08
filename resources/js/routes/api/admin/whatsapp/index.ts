import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::index
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:23
* @route '/api/admin/whatsapp'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/admin/whatsapp',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::index
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:23
* @route '/api/admin/whatsapp'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::index
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:23
* @route '/api/admin/whatsapp'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::index
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:23
* @route '/api/admin/whatsapp'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::index
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:23
* @route '/api/admin/whatsapp'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::index
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:23
* @route '/api/admin/whatsapp'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::index
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:23
* @route '/api/admin/whatsapp'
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
* @see \App\Http\Controllers\Admin\WhatsappMessageController::retry
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:52
* @route '/api/admin/whatsapp/{message}/retry'
*/
export const retry = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: retry.url(args, options),
    method: 'post',
})

retry.definition = {
    methods: ["post"],
    url: '/api/admin/whatsapp/{message}/retry',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::retry
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:52
* @route '/api/admin/whatsapp/{message}/retry'
*/
retry.url = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { message: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { message: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            message: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        message: typeof args.message === 'object'
        ? args.message.id
        : args.message,
    }

    return retry.definition.url
            .replace('{message}', parsedArgs.message.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::retry
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:52
* @route '/api/admin/whatsapp/{message}/retry'
*/
retry.post = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: retry.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::retry
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:52
* @route '/api/admin/whatsapp/{message}/retry'
*/
const retryForm = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: retry.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\WhatsappMessageController::retry
* @see app/Http/Controllers/Admin/WhatsappMessageController.php:52
* @route '/api/admin/whatsapp/{message}/retry'
*/
retryForm.post = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: retry.url(args, options),
    method: 'post',
})

retry.form = retryForm

const whatsapp = {
    index: Object.assign(index, index),
    retry: Object.assign(retry, retry),
}

export default whatsapp