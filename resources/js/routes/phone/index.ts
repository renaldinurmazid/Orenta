import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import verify8ef1b2 from './verify'
/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::verify
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:19
* @route '/phone/verify'
*/
export const verify = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verify.url(options),
    method: 'get',
})

verify.definition = {
    methods: ["get","head"],
    url: '/phone/verify',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::verify
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:19
* @route '/phone/verify'
*/
verify.url = (options?: RouteQueryOptions) => {
    return verify.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::verify
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:19
* @route '/phone/verify'
*/
verify.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verify.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::verify
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:19
* @route '/phone/verify'
*/
verify.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: verify.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::verify
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:19
* @route '/phone/verify'
*/
const verifyForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: verify.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::verify
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:19
* @route '/phone/verify'
*/
verifyForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: verify.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\PhoneVerificationController::verify
* @see app/Http/Controllers/Auth/PhoneVerificationController.php:19
* @route '/phone/verify'
*/
verifyForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: verify.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

verify.form = verifyForm

const phone = {
    verify: Object.assign(verify, verify8ef1b2),
}

export default phone