import fs from 'fs';
const q='[out:json];way["highway"~"primary|secondary|tertiary"](26.79,87.26,26.84,87.30);out geom;';
const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'User-Agent':'dharan-foothills'},body:new URLSearchParams({data:q})});
if(!r.ok)throw new Error('Overpass '+r.status);
const j=await r.json();
const features=j.elements.map(w=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:w.geometry.map(p=>[p.lon,p.lat])}}));
fs.mkdirSync('public/data',{recursive:true});
fs.writeFileSync('public/data/roads.geojson',JSON.stringify({type:'FeatureCollection',features}));
console.log(features.length,'roads. Data © OpenStreetMap contributors (ODbL)');
