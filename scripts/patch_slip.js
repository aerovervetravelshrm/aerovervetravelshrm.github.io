const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'index.html');
const logoB64Path = path.join(root, 'logo_base64.txt');

let html = fs.readFileSync(htmlPath, 'utf8');
const logoB64 = fs.readFileSync(logoB64Path, 'utf8').trim();

// 1) Insert LOGO_B64 constant after DEFAULTS line
const defaultsMarker = "const DEFAULTS={company:'Aeroverve Travels',address:'',retirePct:0,retireLabel:'Provident fund / super',currency:'AUD',weekOff:'sun',probationMonths:6,annual:20,sick:10,casual:6,peak:'12-15..01-10, 06-20..07-20'};";
if (!html.includes(defaultsMarker)) throw new Error('DEFAULTS marker not found');
if (!html.includes('const LOGO_B64=')) {
  html = html.replace(defaultsMarker, defaultsMarker + "\nconst LOGO_B64='" + logoB64 + "';");
}

// 2) Replace drawSlip function with new design matching the approved template
const oldFnStart = "function drawSlip(doc,r){";
const startIdx = html.indexOf(oldFnStart);
if (startIdx === -1) throw new Error('drawSlip not found');
// find the matching closing brace for the function by scanning balanced braces
let depth = 0, i = startIdx, started = false, endIdx = -1;
for (; i < html.length; i++) {
  const ch = html[i];
  if (ch === '{') { depth++; started = true; }
  else if (ch === '}') { depth--; if (started && depth === 0) { endIdx = i + 1; break; } }
}
if (endIdx === -1) throw new Error('could not find end of drawSlip');
const oldFn = html.slice(startIdx, endIdx);

const newFn = `function drawSlip(doc,r){const s=settings(),e=r.e,W=210,L=16,R=W-16,CX=W/2;let y=14;
  const teal=[18,110,92],tealDark=[13,90,76],lightGreen=[232,245,240],grayTxt=[110,118,122],ink=[25,35,40];
  try{doc.addImage(LOGO_B64,'JPEG',CX-13,y,26,26)}catch(err){}
  y+=30;
  doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(...teal);doc.text(pdfSafe((s.company||'Aeroverve Travels').toUpperCase()),CX,y,{align:'center'});
  y+=6;
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...grayTxt);doc.text('JOURNEY REDEFINED',CX,y,{align:'center'});
  y+=9;
  doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(...ink);doc.text(pdfSafe('SALARY SLIP \\u2014 '+fmtMonth(r.m).toUpperCase()),CX,y,{align:'center'});
  y+=9;
  const info=[['Employee Name',e.name],['Employee ID',e.code],['Designation',e.role||'-'],['Pay Period',fmtDate(r.m+'-01')+' \\u2013 '+fmtDate(monthEnd(r.m))]];
  const boxH=22;doc.setFillColor(...lightGreen);doc.rect(L,y,R-L,boxH,'F');
  info.forEach(([k,v],idx)=>{const x=idx%2?L+((R-L)/2)+6:L+6,yy=y+9+Math.floor(idx/2)*11;
    doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(...ink);doc.text(pdfSafe(k),x,yy);
    doc.setFont('helvetica','normal');doc.setTextColor(...ink);doc.text(pdfSafe(v),x+((R-L)/2)-32,yy)});
  y+=boxH+8;
  const table=(title,items,totLabel,tot)=>{doc.setFillColor(...tealDark);doc.rect(L,y,R-L,8,'F');doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(255,255,255);doc.text(title.toUpperCase(),L+4,y+5.5);doc.text('AMOUNT',R-4,y+5.5,{align:'right'});y+=8;
    doc.setFont('helvetica','normal');doc.setFontSize(10);
    items.forEach(([k,v],idx)=>{const rowH=8;if(idx%2===0){doc.setFillColor(...lightGreen);doc.rect(L,y,R-L,rowH,'F')}
      doc.setTextColor(...ink);doc.text(pdfSafe(k),L+4,y+5.5);doc.text(v?moneyPlain(v):'Nil',R-4,y+5.5,{align:'right'});y+=rowH});
    doc.setFillColor(...lightGreen);doc.rect(L,y,R-L,9,'F');doc.setFont('helvetica','bold');doc.setTextColor(...tealDark);doc.text(totLabel,L+4,y+6);doc.text(moneyPlain(tot),R-4,y+6,{align:'right'});y+=9+6};
  table('Earnings',r.earn,'Gross Pay',r.gross);
  table('Deductions',r.ded,'Total Deductions',r.totalDed);
  doc.setDrawColor(...teal);doc.setLineWidth(.6);doc.rect(L,y,R-L,14);
  doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(...ink);doc.text('Net Pay',L+5,y+9);
  doc.setFontSize(13);doc.setTextColor(...tealDark);doc.text(moneyPlain(r.net),R-5,y+9.5,{align:'right'});
  y+=24;
  if(r.note){doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...grayTxt);doc.text('NOTE',L,y);doc.setFontSize(10);doc.setTextColor(...ink);const ln=doc.splitTextToSize(pdfSafe(r.note),R-L);doc.text(ln,L,y+5);y+=8+ln.length*4.5}
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...grayTxt);
  doc.text('This is a system generated salary slip and does not require a signature.',CX,270,{align:'center'});
  try{doc.addImage(LOGO_B64,'JPEG',CX-7,275,14,14)}catch(err){}
  doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...teal);doc.text(pdfSafe(s.company||'Aeroverve Travels'),CX,292,{align:'center'})}`;

html = html.replace(oldFn, newFn);

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('patched ok, new length', html.length);
