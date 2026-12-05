import Auth from './Auth'
import Booking from './Booking'
import Merchant from './Merchant'
import Admin from './Admin'
import Settings from './Settings'
import MidtransNotificationController from './MidtransNotificationController'

const Controllers = {
    Auth: Object.assign(Auth, Auth),
    Booking: Object.assign(Booking, Booking),
    Merchant: Object.assign(Merchant, Merchant),
    Admin: Object.assign(Admin, Admin),
    Settings: Object.assign(Settings, Settings),
    MidtransNotificationController: Object.assign(MidtransNotificationController, MidtransNotificationController),
}

export default Controllers