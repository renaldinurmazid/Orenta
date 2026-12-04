import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\DepositController::receive
* @see app/Http/Controllers/Merchant/DepositController.php:15
* @route '/bookings/{booking}/deposit/receive'
*/
export const receive = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: receive.url(args, options),
    method: 'post',
})

receive.definition = {
    methods: ["post"],
    url: '/bookings/{booking}/deposit/receive',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\DepositController::receive
* @see app/Http/Controllers/Merchant/DepositController.php:15
* @route '/bookings/{booking}/deposit/receive'
*/
receive.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return receive.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\DepositController::receive
* @see app/Http/Controllers/Merchant/DepositController.php:15
* @route '/bookings/{booking}/deposit/receive'
*/
receive.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: receive.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\DepositController::receive
* @see app/Http/Controllers/Merchant/DepositController.php:15
* @route '/bookings/{booking}/deposit/receive'
*/
const receiveForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: receive.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\DepositController::receive
* @see app/Http/Controllers/Merchant/DepositController.php:15
* @route '/bookings/{booking}/deposit/receive'
*/
receiveForm.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: receive.url(args, options),
    method: 'post',
})

receive.form = receiveForm

/**
* @see \App\Http\Controllers\Merchant\DepositController::settle
* @see app/Http/Controllers/Merchant/DepositController.php:24
* @route '/bookings/{booking}/deposit/settle'
*/
export const settle = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: settle.url(args, options),
    method: 'post',
})

settle.definition = {
    methods: ["post"],
    url: '/bookings/{booking}/deposit/settle',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\DepositController::settle
* @see app/Http/Controllers/Merchant/DepositController.php:24
* @route '/bookings/{booking}/deposit/settle'
*/
settle.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return settle.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\DepositController::settle
* @see app/Http/Controllers/Merchant/DepositController.php:24
* @route '/bookings/{booking}/deposit/settle'
*/
settle.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: settle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\DepositController::settle
* @see app/Http/Controllers/Merchant/DepositController.php:24
* @route '/bookings/{booking}/deposit/settle'
*/
const settleForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: settle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\DepositController::settle
* @see app/Http/Controllers/Merchant/DepositController.php:24
* @route '/bookings/{booking}/deposit/settle'
*/
settleForm.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: settle.url(args, options),
    method: 'post',
})

settle.form = settleForm

const deposits = {
    receive: Object.assign(receive, receive),
    settle: Object.assign(settle, settle),
}

export default deposits