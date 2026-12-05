"use strict";
// Published card values, in onyx / sapphire / emerald / ruby / diamond order.
// Cross-reference: github.com/bouk/splendimax/blob/master/Splendor%20Cards.csv
const splendorResources=typeof tableTheme==='undefined'?null:tableTheme.resources;
const gemNames=splendorResources?.names||['오닉스','사파이어','에메랄드','루비','다이아','황금'];
const gemSigns=splendorResources?.signs||['⬟','◆','▲','♥','✦','●'];
const resourceName=splendorResources?.unit||'보석';
const resourceText=text=>splendorResources?text.replaceAll('보석',resourceName).replaceAll('황금',gemNames[5]):text;
const catalog=[];
const cardRows=[
  ['001111 002111 002012 010130 000210 000202 000300 104000',
   '010111 010121 000221 001310 020001 020200 030000 100040',
   '011110 011210 012200 011003 010020 022000 003000 100400',
   '011011 021011 021020 003101 001002 002020 000030 140000',
   '011101 011102 020102 030011 002100 000022 000003 100004'],
  ['102203 120303 201420 200530 200005 360000',
   '102230 132300 203005 240012 205000 306000',
   '120320 103032 220140 230050 200050 300006',
   '100233 123002 212004 205300 200500 300600',
   '130022 133020 204201 250003 250000 300060'],
  ['303533 400070 430360 530070','350333 400007 433006 503007',
   '333350 470000 460033 570003','333035 407000 406303 507300',
   '335303 400700 403630 500730']
];
cardRows.forEach((groups,tier)=>groups.forEach((group,j)=>group.split(' ').forEach(code=>{
  const [vp,...cost]=Array.from(code,Number);
  catalog.push({id:catalog.length,tier,color:[0,1,4,2,3][j],vp,cost});
})));
const patrons=['00440','30033','40004','04400','03330','03303','40040','33003','30330','04004'].map(s=>Array.from(s,Number));
