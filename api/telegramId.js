import TelegramAuthService from './Services/TelegramAuthService';

const TELEGRAM_ID = TelegramAuthService.getTelegramUser()?.id;
// const TELEGRAM_ID = 1231978605;
// const TELEGRAM_ID = 123456789;
export default TELEGRAM_ID;