import TenantController from './TenantController'
import SubscriptionController from './SubscriptionController'

const Admin = {
    TenantController: Object.assign(TenantController, TenantController),
    SubscriptionController: Object.assign(SubscriptionController, SubscriptionController),
}

export default Admin