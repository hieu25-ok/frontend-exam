import controller from '../../controller/return-loan-controller.js';
import schema from '../validation/return-loan-validation.js';
export default {method:'post',path:'/loans/:id/return',policy:'editor',schema:schema,controller};
