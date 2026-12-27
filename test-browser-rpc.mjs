// 直接在浏览器控制台测试
// 复制以下代码到浏览器控制台执行：

const testRPC = async () => {
  console.log('Testing RPC...');
  
  const request = {
    jsonrpc: '2.0',
    id: 'test-' + Date.now(),
    method: 'aria2.tellActive',
    params: []
  };
  
  console.log('Request:', JSON.stringify(request, null, 2));
  
  try {
    const response = await fetch('http://localhost:6800/jsonrpc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request)
    });
    
    console.log('Response status:', response.status);
    console.log('Response OK:', response.ok);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`HTTP ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Success! Data:', data);
    
  } catch (error) {
    console.error('Error:', error);
  }
};

testRPC();
