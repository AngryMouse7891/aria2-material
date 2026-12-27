import Aria2 from 'aria2';

const aria2 = new Aria2({ 
  host: 'localhost', 
  port: 6800,
  secure: false,
  secret: '',
  path: '/jsonrpc'
});

console.log('Testing aria2.js library...\n');

// 方法 1: 使用 call 方法，传递数组参数
try {
  console.log('Test 1: call with array parameter');
  const result1 = await aria2.call('aria2.tellActive', []);
  console.log('✓ Success:', result1);
} catch (err) {
  console.error('✗ Error:', err.message);
}

// 方法 2: 直接使用 multicall
try {
  console.log('\nTest 2: multicall');
  const result2 = await aria2.multicall([
    ['aria2.tellActive', []],
    ['aria2.getVersion', []]
  ]);
  console.log('✓ Success:', result2);
} catch (err) {
  console.error('✗ Error:', err.message);
}

console.log('\nDone!');