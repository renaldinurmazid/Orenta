import Admin from './Admin'
import Auth from './Auth'
import Booking from './Booking'
import Merchant from './Merchant'
import Settings from './Settings'
import MidtransNotificationController from './MidtransNotificationController'

const Controllers = {
    Admin: Object.assign(Admin, Admin),
    Auth: Object.assign(Auth, Auth),
    Booking: Object.assign(Booking, Booking),
    Merchant: Object.assign(Merchant, Merchant),
    Settings: Object.assign(Settings, Settings),
    MidtransNotificationController: Object.assign(MidtransNotificationController, MidtransNotificationController),
}

export default Controllers