import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::store
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:35
* @route '/phone/verify'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/phone/verify',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::store
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:35
* @route '/phone/verify'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::store
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:35
* @route '/phone/verify'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::store
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:35
* @route '/phone/verify'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::store
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:35
* @route '/phone/verify'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::resend
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:49
* @route '/phone/verify/resend'
*/
export const resend = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resend.url(options),
    method: 'post',
})

resend.definition = {
    methods: ["post"],
    url: '/phone/verify/resend',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::resend
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:49
* @route '/phone/verify/resend'
*/
resend.url = (options?: RouteQueryOptions) => {
    return resend.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::resend
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:49
* @route '/phone/verify/resend'
*/
resend.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resend.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::resend
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:49
* @route '/phone/verify/resend'
*/
const resendForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resend.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::resend
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:49
* @route '/phone/verify/resend'
*/
resendForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resend.url(options),
    method: 'post',
})

resend.form = resendForm

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::update
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:61
* @route '/phone/verify'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/phone/verify',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::update
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:61
* @route '/phone/verify'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::update
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:61
* @route '/phone/verify'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::update
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:61
* @route '/phone/verify'
*/
const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::update
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:61
* @route '/phone/verify'
*/
updateForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

const verify = {
    store: Object.assign(store, store),
    resend: Object.assign(resend, resend),
    update: Object.assign(update, update),
}

export default verify