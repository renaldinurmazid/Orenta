import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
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
* @see \App\Http\Controllers\Booking\StatusController::documents
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
export const documents = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: documents.url(options),
    method: 'post',
})

documents.definition = {
    methods: ["post"],
    url: '/booking/status/documents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Booking\StatusController::documents
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
documents.url = (options?: RouteQueryOptions) => {
    return documents.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\StatusController::documents
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
documents.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: documents.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::documents
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
const documentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: documents.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::documents
* @see app/Http/Controllers/Booking/StatusController.php:84
* @route '/booking/status/documents'
*/
documentsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: documents.url(options),
    method: 'post',
})

documents.form = documentsForm

/**
* @see \App\Http\Controllers\Booking\StatusController::payment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
export const payment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: payment.url(options),
    method: 'post',
})

payment.definition = {
    methods: ["post"],
    url: '/booking/status/payment',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Booking\StatusController::payment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
payment.url = (options?: RouteQueryOptions) => {
    return payment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\StatusController::payment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
payment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: payment.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::payment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
const paymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: payment.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Booking\StatusController::payment
* @see app/Http/Controllers/Booking/StatusController.php:115
* @route '/booking/status/payment'
*/
paymentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: payment.url(options),
    method: 'post',
})

payment.form = paymentForm

const status = {
    verify: Object.assign(verify, verify),
    documents: Object.assign(documents, documents),
    payment: Object.assign(payment, payment),
}

export default status