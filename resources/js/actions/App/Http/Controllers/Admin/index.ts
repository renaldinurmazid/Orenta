import AuthController from './AuthController'
import DashboardController from './DashboardController'
import TenantController from './TenantController'
import SubscriptionController from './SubscriptionController'
import UserController from './UserController'
import WhatsappMessageController from './WhatsappMessageController'
import AuditLogController from './AuditLogController'

const Admin = {
    AuthController: Object.assign(AuthController, AuthController),
    DashboardController: Object.assign(DashboardController, DashboardController),
    TenantController: Object.assign(TenantController, TenantController),
    SubscriptionController: Object.assign(SubscriptionController, SubscriptionController),
    UserController: Object.assign(UserController, UserController),
    WhatsappMessageController: Object.assign(WhatsappMessageController, WhatsappMessageController),
    AuditLogController: Object.assign(AuditLogController, AuditLogController),
}

export default Admin