
// Quick local test
import fetch from 'node-fetch';
const res = await fetch('http://localhost:8080/chat',{
  method:'POST', headers:{'Content-Type':'application/json'},
  body: JSON.stringify({message:'How can I pay my fees?'})
});
console.log(await res.json());