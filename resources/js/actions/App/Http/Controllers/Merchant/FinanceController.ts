import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Merchant\FinanceController::index
* @see app/Http/Controllers/Merchant/FinanceController.php:23
* @route '/finance'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/finance',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Merchant\FinanceController::index
* @see app/Http/Controllers/Merchant/FinanceController.php:23
* @route '/finance'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\FinanceController::index
* @see app/Http/Controllers/Merchant/FinanceController.php:23
* @route '/finance'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::index
* @see app/Http/Controllers/Merchant/FinanceController.php:23
* @route '/finance'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::index
* @see app/Http/Controllers/Merchant/FinanceController.php:23
* @route '/finance'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::index
* @see app/Http/Controllers/Merchant/FinanceController.php:23
* @route '/finance'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::index
* @see app/Http/Controllers/Merchant/FinanceController.php:23
* @route '/finance'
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
* @see \App\Http\Controllers\Merchant\FinanceController::storeExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:88
* @route '/finance/expenses'
*/
export const storeExpense = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeExpense.url(options),
    method: 'post',
})

storeExpense.definition = {
    methods: ["post"],
    url: '/finance/expenses',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Merchant\FinanceController::storeExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:88
* @route '/finance/expenses'
*/
storeExpense.url = (options?: RouteQueryOptions) => {
    return storeExpense.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\FinanceController::storeExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:88
* @route '/finance/expenses'
*/
storeExpense.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeExpense.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::storeExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:88
* @route '/finance/expenses'
*/
const storeExpenseForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeExpense.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::storeExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:88
* @route '/finance/expenses'
*/
storeExpenseForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeExpense.url(options),
    method: 'post',
})

storeExpense.form = storeExpenseForm

/**
* @see \App\Http\Controllers\Merchant\FinanceController::destroyExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:105
* @route '/finance/expenses/{expense}'
*/
export const destroyExpense = (args: { expense: number | { id: number } } | [expense: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyExpense.url(args, options),
    method: 'delete',
})

destroyExpense.definition = {
    methods: ["delete"],
    url: '/finance/expenses/{expense}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Merchant\FinanceController::destroyExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:105
* @route '/finance/expenses/{expense}'
*/
destroyExpense.url = (args: { expense: number | { id: number } } | [expense: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { expense: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { expense: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            expense: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        expense: typeof args.expense === 'object'
        ? args.expense.id
        : args.expense,
    }

    return destroyExpense.definition.url
            .replace('{expense}', parsedArgs.expense.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Merchant\FinanceController::destroyExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:105
* @route '/finance/expenses/{expense}'
*/
destroyExpense.delete = (args: { expense: number | { id: number } } | [expense: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyExpense.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::destroyExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:105
* @route '/finance/expenses/{expense}'
*/
const destroyExpenseForm = (args: { expense: number | { id: number } } | [expense: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyExpense.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Merchant\FinanceController::destroyExpense
* @see app/Http/Controllers/Merchant/FinanceController.php:105
* @route '/finance/expenses/{expense}'
*/
destroyExpenseForm.delete = (args: { expense: number | { id: number } } | [expense: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyExpense.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroyExpense.form = destroyExpenseForm

const FinanceController = { index, storeExpense, destroyExpense }

export default FinanceController