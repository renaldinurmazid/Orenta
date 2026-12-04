import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Booking\StatusController::show
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/booking/status',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Booking\StatusController::show
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\StatusController::show
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::show
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::show
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::show
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::show
* @see app/Http/Controllers/Booking/StatusController.php:31
* @route '/booking/status'
*/
showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Booking\StatusController::verify
* @see app/Http/Controllers/Booking/StatusController.php:64
* @route '/booking/status/verify'
*/
export const verify = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verify.url(options),
    method: 'post',
})

verify.definition = {
    methods: ["post"],
    url: '/booking/status/verify',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Booking\StatusController::verify
* @see app/Http/Controllers/Booking/StatusController.php:64
* @route '/booking/status/verify'
*/
verify.url = (options?: RouteQueryOptions) => {
    return verify.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\StatusController::verify
* @see app/Http/Controllers/Booking/StatusController.php:64
* @route '/booking/status/verify'
*/
verify.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verify.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::verify
* @see app/Http/Controllers/Booking/StatusController.php:64
* @route '/booking/status/verify'
*/
const verifyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: verify.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::verify
* @see app/Http/Controllers/Booking/StatusController.php:64
* @route '/booking/status/verify'
*/
verifyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: verify.url(options),
    method: 'post',
})

verify.form = verifyForm

/**
* @see \App\Http\Controllers\Booking\StatusController::uploadDocuments
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
export const uploadDocuments = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadDocuments.url(options),
    method: 'post',
})

uploadDocuments.definition = {
    methods: ["post"],
    url: '/booking/status/documents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Booking\StatusController::uploadDocuments
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
uploadDocuments.url = (options?: RouteQueryOptions) => {
    return uploadDocuments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\StatusController::uploadDocuments
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
uploadDocuments.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadDocuments.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::uploadDocuments
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
const uploadDocumentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: uploadDocuments.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::uploadDocuments
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
uploadDocumentsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: uploadDocuments.url(options),
    method: 'post',
})

uploadDocuments.form = uploadDocumentsForm

/**
* @see \App\Http\Controllers\Booking\StatusController::submitPayment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
export const submitPayment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submitPayment.url(options),
    method: 'post',
})

submitPayment.definition = {
    methods: ["post"],
    url: '/booking/status/payment',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Booking\StatusController::submitPayment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
submitPayment.url = (options?: RouteQueryOptions) => {
    return submitPayment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\StatusController::submitPayment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
submitPayment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submitPayment.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::submitPayment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
const submitPaymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: submitPayment.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::submitPayment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
submitPaymentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: submitPayment.url(options),
    method: 'post',
})

submitPayment.form = submitPaymentForm

const StatusController = { show, verify, uploadDocuments, submitPayment }

export default StatusController