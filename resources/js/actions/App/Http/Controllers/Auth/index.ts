import PhoneVerificationController from './PhoneVerificationController'
import OnboardingController from './OnboardingController'
import PasswordResetController from './PasswordResetController'

const Auth = {
    PhoneVerificationController: Object.assign(PhoneVerificationController, PhoneVerificationController),
    OnboardingController: Object.assign(OnboardingController, OnboardingController),
    PasswordResetController: Object.assign(PasswordResetController, PasswordResetController),
}

export default Auth