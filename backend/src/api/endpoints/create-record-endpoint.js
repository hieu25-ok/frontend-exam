import controller from '../../controller/create-record-controller.js';
import schema from '../validation/create-record-validation.js';
export default {method:'post',path:'/loans',policy:'editor',schema:schema,controller};
