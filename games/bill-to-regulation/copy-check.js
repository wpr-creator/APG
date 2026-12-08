(function(root){'use strict';
function normalized(value){
 const raw=String(value??''),chars=[],positions=[];
 for(let i=0;i<raw.length;i++){
  let c=raw[i].replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[‐‑–—]/g,'-');
  if(/\s/.test(c)){if(chars.length&&chars.at(-1)!==' '&&!/[.,!?;:"']/.test(chars.at(-1))){chars.push(' ');positions.push(i);}continue;}
  if(/[.,!?;:]/.test(c)&&chars.at(-1)===' '){chars.pop();positions.pop();}
  chars.push(c);positions.push(i);
 }
 if(chars.at(-1)===' '){chars.pop();positions.pop();}
 return {text:chars.join(''),positions,end:raw.length};
}
function normalize(value){return normalized(value).text;}
function check(expected,actual){const source=normalized(expected),typed=normalized(actual);expected=source.text;actual=typed.text;if(expected===actual)return{ok:true};let index=0;while(index<expected.length&&index<actual.length&&expected[index]===actual[index])index++;const want=expected[index],got=actual[index];let message;if(got===undefined)message='The copy stops early. Keep typing from the marked character.';else if(want===undefined)message='Extra text at the end. Remove the marked addition.';else if(want===' '||got===' ')message='Spacing mismatch at character '+(index+1)+'. Match the original’s spaces.';else if(want.toLowerCase()===got.toLowerCase())message='Capitalization mismatch at character '+(index+1)+'. Use '+JSON.stringify(want)+'.';else if(/[^a-z0-9\s]/i.test(want)||/[^a-z0-9\s]/i.test(got))message='Punctuation mismatch at character '+(index+1)+'. Match '+JSON.stringify(want)+'.';else message='Word or spelling mismatch near character '+(index+1)+'. Compare the marked text.';return{ok:false,index,actualIndex:typed.positions[index]??typed.end,expectedIndex:source.positions[index]??source.end,message};}
const api={check,normalize};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CopyCheck=api;
})(typeof window==='undefined'?globalThis:window);
