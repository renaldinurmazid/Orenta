import tenants from './tenants'
import subscriptions from './subscriptions'

const admin = {
    tenants: Object.assign(tenants, tenants),
    subscriptions: Object.assign(subscriptions, subscriptions),
}

export default admin