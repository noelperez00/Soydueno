const u='https://soydueno.com/img/siloe-ii/v1.mp4';
for(const h of [{}, {Range:'bytes=0-1'}, {Range:'bytes=1000000-1000099'}]){const r=await fetch(u,{headers:h});const b=await r.arrayBuffer();console.log('R',JSON.stringify(h),r.status,r.headers.get('accept-ranges'),r.headers.get('content-range'),r.headers.get('content-length'),b.byteLength,r.headers.get('content-type'))}
