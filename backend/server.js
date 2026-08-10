const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || '*';

const places = [
  { id:'male', name:'Malé City', detail:'Republic Square area', lat:4.1755, lng:73.5093 },
  { id:'airport', name:'Velana International Airport', detail:'Hulhulé, Maldives', lat:4.1918, lng:73.5291 },
  { id:'hulhumale', name:'Hulhumalé Central Park', detail:'Hulhumalé', lat:4.2110, lng:73.5408 },
  { id:'phase2', name:'Hulhumalé Phase 2', detail:'Hulhumalé', lat:4.2334, lng:73.5449 },
  { id:'bridge', name:'Sinamalé Bridge', detail:'Malé–Hulhulé', lat:4.1838, lng:73.5198 },
  { id:'villingili', name:'Villingili Ferry Terminal', detail:'Malé', lat:4.1693, lng:73.5009 },
  { id:'artificial', name:'Artificial Beach', detail:'Malé', lat:4.1747, lng:73.5186 },
  { id:'adk', name:'ADK Hospital', detail:'Malé', lat:4.1742, lng:73.5077 },
  { id:'stadium', name:'National Football Stadium', detail:'Malé', lat:4.1740, lng:73.5131 },
  { id:'hmh', name:'Hulhumalé Hospital', detail:'Hulhumalé', lat:4.2103, lng:73.5427 }
];

const vehicleTypes = {
  mini:{ name:'Dhathuru Mini', base:28, perKm:10, seats:4, eta:3 },
  comfort:{ name:'Dhathuru Comfort', base:40, perKm:13, seats:4, eta:5 },
  xl:{ name:'Dhathuru XL', base:55, perKm:17, seats:6, eta:7 }
};

const drivers = [
  { id:'d1', name:'Ahmed', rating:4.94, car:'Toyota Aqua', plate:'A0-1842', phone:'+960 777 1432' },
  { id:'d2', name:'Hassan', rating:4.90, car:'Honda Fit', plate:'A0-3118', phone:'+960 999 2654' },
  { id:'d3', name:'Ibrahim', rating:4.97, car:'Toyota Prius', plate:'A0-5520', phone:'+960 744 9801' }
];

const rides = [];

function haversineKm(a,b){
  const R=6371, dLat=(b.lat-a.lat)*Math.PI/180, dLng=(b.lng-a.lng)*Math.PI/180;
  const lat1=a.lat*Math.PI/180, lat2=b.lat*Math.PI/180;
  const h=Math.sin(dLat/2)**2 + Math.sin(dLng/2)**2*Math.cos(lat1)*Math.cos(lat2);
  return R*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
}

function estimateRide(pickup,destination,type='mini'){
  const v=vehicleTypes[type]||vehicleTypes.mini;
  const road=Math.max(1,haversineKm(pickup,destination)*1.32);
  const bridge=road>3.2?8:0;
  return {
    vehicleType:type,
    vehicleName:v.name,
    distanceKm:+road.toFixed(1),
    durationMin:Math.max(4,Math.round(road*2.6+2)),
    etaMin:v.eta,
    priceMvr:Math.round(v.base+road*v.perKm+bridge),
    seats:v.seats
  };
}

function corsHeaders(req){
  const requestOrigin = req.headers.origin;
  const allowedOrigin = FRONTEND_URL === '*' ? '*' : (requestOrigin === FRONTEND_URL ? requestOrigin : FRONTEND_URL);
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function json(req,res,status,data){
  const body=JSON.stringify(data);
  res.writeHead(status,{
    ...corsHeaders(req),
    'Content-Type':'application/json',
    'Content-Length':Buffer.byteLength(body),
    'Cache-Control':'no-store'
  });
  res.end(body);
}

function readBody(req){
  return new Promise((resolve,reject)=>{
    let data='';
    req.on('data',c=>data+=c);
    req.on('end',()=>{try{resolve(data?JSON.parse(data):{})}catch(e){reject(e)}});
    req.on('error',reject);
  });
}

const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,`http://${req.headers.host||'localhost'}`);

  if(req.method==='OPTIONS'){
    res.writeHead(204,corsHeaders(req));
    return res.end();
  }

  try{
    if(req.method==='GET'&&u.pathname==='/') return json(req,res,200,{app:'Dhathuru API',ok:true});
    if(req.method==='GET'&&u.pathname==='/api/health') return json(req,res,200,{ok:true,app:'Dhathuru'});
    if(req.method==='GET'&&u.pathname==='/api/places') return json(req,res,200,places);
    if(req.method==='GET'&&u.pathname==='/api/rides') return json(req,res,200,rides);
    if(req.method==='GET'&&u.pathname==='/api/driver/summary') return json(req,res,200,{online:true,todayEarningsMvr:684,todayTrips:9,onlineHours:5.7,rating:4.93,acceptanceRate:92});

    if(req.method==='POST'&&u.pathname==='/api/estimate'){
      const b=await readBody(req);
      if(!b.pickup||!b.destination) return json(req,res,400,{error:'pickup and destination are required'});
      return json(req,res,200,estimateRide(b.pickup,b.destination,b.vehicleType));
    }

    if(req.method==='POST'&&u.pathname==='/api/rides'){
      const b=await readBody(req);
      if(!b.pickup||!b.destination) return json(req,res,400,{error:'pickup and destination are required'});
      const estimate=estimateRide(b.pickup,b.destination,b.vehicleType);
      const driver=drivers[Math.floor(Math.random()*drivers.length)];
      const ride={
        id:crypto.randomUUID(),
        code:`DHA-${Math.floor(1000+Math.random()*9000)}`,
        createdAt:new Date().toISOString(),
        status:'driver_assigned',
        pickup:b.pickup,
        destination:b.destination,
        paymentMethod:b.paymentMethod||'cash',
        estimate,
        driver,
        timeline:[{status:'driver_assigned',at:new Date().toISOString()}]
      };
      rides.unshift(ride);
      return json(req,res,201,ride);
    }

    const statusMatch=u.pathname.match(/^\/api\/rides\/([^/]+)\/status$/);
    if(req.method==='PATCH'&&statusMatch){
      const ride=rides.find(r=>r.id===statusMatch[1]);
      if(!ride) return json(req,res,404,{error:'Ride not found'});
      const b=await readBody(req);
      const allowed=['driver_assigned','arriving','in_progress','completed','cancelled'];
      if(!allowed.includes(b.status)) return json(req,res,400,{error:'Invalid status'});
      ride.status=b.status;
      ride.timeline.push({status:b.status,at:new Date().toISOString()});
      return json(req,res,200,ride);
    }

    const rideMatch=u.pathname.match(/^\/api\/rides\/([^/]+)$/);
    if(req.method==='GET'&&rideMatch){
      const ride=rides.find(r=>r.id===rideMatch[1]);
      return ride?json(req,res,200,ride):json(req,res,404,{error:'Ride not found'});
    }

    return json(req,res,404,{error:'Not found'});
  }catch(e){
    return json(req,res,500,{error:'Server error',message:e.message});
  }
});

server.listen(PORT,()=>console.log(`Dhathuru API running on port ${PORT}`));
