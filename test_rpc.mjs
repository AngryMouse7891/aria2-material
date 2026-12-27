import Aria2 from 'aria2';

const aria2 = new Aria2({ 
  host: 'localhost', 
  port: 6800,
  secure: false,
  secret: '',
  path: '/jsonrpc'
});

(async () => {
  console.log('Testing RPC connection...');
  
  try {
    // Test 1: List methods
    console.log('\n1. Listing methods...');
    const methods = await aria2.listMethods();
    console.log('✓ Found', methods.length, 'methods');
    console.log('Sample:', methods.slice(0, 5));
    
    // Test 2: Get version
    console.log('\n2. Getting version...');
    const version = await aria2.call('aria2.getVersion', []);
    console.log('✓ Version:', version);
    
    // Test 3: Tell active
    console.log('\n3. Getting active tasks...');
    const active = await aria2.call('aria2.tellActive', []);
    console.log('✓ Active tasks:', active.length);
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('Full error:', error);
  }
})();
