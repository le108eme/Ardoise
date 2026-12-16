const fs=require('fs'), babel=require('@babel/core');
const js=babel.transformSync(fs.readFileSync('src/app.js','utf8'),{presets:[['@babel/preset-env',{targets:{safari:'9',ios:'9'},modules:false,include:['@babel/plugin-transform-template-literals']}]],comments:false,compact:false}).code;
const b64=f=>fs.readFileSync(f).toString('base64');
const css=`@font-face{font-family:Fredoka;font-weight:500;src:url(data:font/woff;base64,${b64('fonts/f500.woff')}) format('woff')}
@font-face{font-family:Fredoka;font-weight:600;src:url(data:font/woff;base64,${b64('fonts/f600.woff')}) format('woff')}
`+fs.readFileSync('src/style.css','utf8');
const html=`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="color-scheme" content="dark"><meta name="darkreader-lock">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="Ardoise"><meta name="application-name" content="Ardoise">${fs.existsSync('icon.png')?`<link rel="apple-touch-icon" href="data:image/png;base64,${b64('icon.png')}">`:''}
<title>Ardoise</title>
<meta name="claude:search" content="Ardoise : jeu éducatif pour enfant de CP en 16:9, avec un compagnon façon Tamagotchi. Missions de cinq exercices de lecture et de calcul, cartes à collectionner, puis il s’endort. Fond noir, formes douces, police Fredoka, jouable aux flèches et au toucher.">
<style>${css}</style></head>
<body><div id="stage"><div id="screen"></div></div>
<script>${js}</script></body></html>`;
fs.mkdirSync('dist',{recursive:true}); fs.writeFileSync('dist/index.html',html); console.log('ok',html.length);
