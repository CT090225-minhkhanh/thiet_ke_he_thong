// Nạp tầng nghiệp vụ dùng chung với trình duyệt (các tệp này gắn mọi thứ vào globalThis.App).
'use strict';
['data', 'store', 'services'].forEach((f) => require('../js/' + f + '.js'));
module.exports = globalThis.App;
