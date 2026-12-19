export function mediaRange(header,length) {
  if(!header)return {status:200,start:0,end:length-1};
  const match=header.match(/^bytes=(\d*)-(\d*)$/);if(!match || (!match[1]&&!match[2]))return {status:416};
  let start,end;
  if(!match[1]){const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return {status:416};start=Math.max(0,length-suffix);end=length-1;}
  else{start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),length-1):length-1;}
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=length||end<start)return {status:416};
  return {status:206,start,end};
}
