import Auth from './Auth'
import Booking from './Booking'
import Merchant from './Merchant'
import Admin from './Admin'
import Settings from './Settings'

const Controllers = {
    Auth: Object.assign(Auth, Auth),
    Booking: Object.assign(Booking, Booking),
    Merchant: Object.assign(Merchant, Merchant),
    Admin: Object.assign(Admin, Admin),
    Settings: Object.assign(Settings, Settings),
}

export default Controllers