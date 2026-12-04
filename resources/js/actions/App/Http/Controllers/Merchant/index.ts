import DashboardController from './DashboardController'
import CalendarController from './CalendarController'
import VehicleController from './VehicleController'
import BookingController from './BookingController'
import InvoiceController from './InvoiceController'
import PaymentController from './PaymentController'
import DepositController from './DepositController'
import DocumentController from './DocumentController'
import InspectionController from './InspectionController'
import FinanceController from './FinanceController'
import MaintenanceController from './MaintenanceController'
import AddonController from './AddonController'
import PaymentMethodController from './PaymentMethodController'
import SettingsController from './SettingsController'
import SubscriptionController from './SubscriptionController'

const Merchant = {
    DashboardController: Object.assign(DashboardController, DashboardController),
    CalendarController: Object.assign(CalendarController, CalendarController),
    VehicleController: Object.assign(VehicleController, VehicleController),
    BookingController: Object.assign(BookingController, BookingController),
    InvoiceController: Object.assign(InvoiceController, InvoiceController),
    PaymentController: Object.assign(PaymentController, PaymentController),
    DepositController: Object.assign(DepositController, DepositController),
    DocumentController: Object.assign(DocumentController, DocumentController),
    InspectionController: Object.assign(InspectionController, InspectionController),
    FinanceController: Object.assign(FinanceController, FinanceController),
    MaintenanceController: Object.assign(MaintenanceController, MaintenanceController),
    AddonController: Object.assign(AddonController, AddonController),
    PaymentMethodController: Object.assign(PaymentMethodController, PaymentMethodController),
    SettingsController: Object.assign(SettingsController, SettingsController),
    SubscriptionController: Object.assign(SubscriptionController, SubscriptionController),
}

export default Merchant