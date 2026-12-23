import controller from '../../controller/login-controller.js';
import schema from '../validation/login-validation.js';
export default {method:'post',path:'/auth/login',policy:'public',schema:schema,controller};
