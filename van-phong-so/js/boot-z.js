if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!window.claude)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
