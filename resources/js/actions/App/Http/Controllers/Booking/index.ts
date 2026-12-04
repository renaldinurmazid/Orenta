import PortalController from './PortalController'
import InvoiceController from './InvoiceController'
import StatusController from './StatusController'

const Booking = {
    PortalController: Object.assign(PortalController, PortalController),
    InvoiceController: Object.assign(InvoiceController, InvoiceController),
    StatusController: Object.assign(StatusController, StatusController),
}

export default Booking