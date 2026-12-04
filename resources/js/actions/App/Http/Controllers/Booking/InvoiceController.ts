import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
const InvoiceController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: InvoiceController.url(options),
    method: 'get',
})

InvoiceController.definition = {
    methods: ["get","head"],
    url: '/booking/invoice',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
InvoiceController.url = (options?: RouteQueryOptions) => {
    return InvoiceController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
InvoiceController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: InvoiceController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
InvoiceController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: InvoiceController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
const InvoiceControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: InvoiceController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
InvoiceControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: InvoiceController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Booking\InvoiceController::__invoke
* @see app/Http/Controllers/Booking/InvoiceController.php:19
* @route '/booking/invoice'
*/
InvoiceControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: InvoiceController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

InvoiceController.form = InvoiceControllerForm

export default InvoiceController