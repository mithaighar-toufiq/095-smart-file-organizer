"use strict";
var CATS={
"Images":["jpg","jpeg","png","gif","webp","svg","bmp","ico","heic","tiff"],
"Documents":["pdf","doc","docx","txt","md","rtf","odt","xls","xlsx","csv","ppt","pptx","epub"],
"Videos":["mp4","mkv","mov","avi","webm","wmv","flv"],
"Audio":["mp3","wav","ogg","flac","m4a","aac"],
"Archives":["zip","rar","7z","tar","gz","bz2","xz","iso"],
"Code":["html","css","js","ts","py","java","c","cpp","h","json","xml","php","rb","go","rs","sh","sql"],
"Installers":["exe","msi","dmg","apk","deb","rpm","appimage"],
"Fonts":["ttf","otf","woff","woff2"]
};
var EXT2CAT={};
Object.keys(CATS).forEach(function(c){CATS[c].forEach(function(e){EXT2CAT[e]=c;});});
var plan=null;
var $=function(id){return document.getElementById(id);};
function extOf(name){
  var i=name.lastIndexOf(".");
  if(i<=0||i===name.length-1)return "";
  return name.slice(i+1).toLowerCase();
}
function fmtSize(n){
  if(n<1024)return n+" B";
  var units=["KB","MB","GB","TB"],v=n;
  for(var i=0;i<units.length;i++){v/=1024;if(v<1024)return v.toFixed(v<10?2:1)+" "+units[i];}
  return v.toFixed(1)+" TB";
}
function analyze(files){
  var groups={},total=0,seen={},dups=[];
  files.forEach(function(f){
    var ext=extOf(f.name);
    var cat=ext?(EXT2CAT[ext]||"Other"):"No extension";
    if(!groups[cat])groups[cat]={files:[],size:0};
    groups[cat].files.push({name:f.name,size:f.size,ext:ext||"—"});
    groups[cat].size+=f.size;total+=f.size;
    var key=f.name.toLowerCase()+"|"+f.size;
    if(seen[key])dups.push(f.name+" ("+fmtSize(f.size)+")");
    else seen[key]=true;
  });
  Object.keys(groups).forEach(function(c){
    groups[c].files.sort(function(a,b){return b.size-a.size;});
  });
  return {groups:groups,total:total,count:files.length,dups:dups};
}
function render(){
  $("results").hidden=false;
  $("sFiles").textContent=plan.count;
  $("sSize").textContent=fmtSize(plan.total);
  $("sFolders").textContent=Object.keys(plan.groups).length;
  $("sDups").textContent=plan.dups.length;
  var dupBox=$("dupBox");dupBox.innerHTML="";
  if(plan.dups.length){
    var d=document.createElement("div");d.className="dup";
    var h=document.createElement("h3");h.textContent="Possible duplicates (same name + same size)";
    d.appendChild(h);
    plan.dups.forEach(function(name){
      var p=document.createElement("div");p.textContent="• "+name;d.appendChild(p);
    });
    var note=document.createElement("div");
    note.textContent="Same name and size usually means a copy — check before deleting anything. Contents were not compared.";
    d.appendChild(note);dupBox.appendChild(d);
  }
  var wrap=$("folders");wrap.innerHTML="";
  Object.keys(plan.groups).sort(function(a,b){return plan.groups[b].size-plan.groups[a].size;}).forEach(function(cat){
    var g=plan.groups[cat];
    var sec=document.createElement("section");sec.className="folder";
    var h=document.createElement("h3");
    var left=document.createElement("b");left.textContent=cat+"/";
    var right=document.createElement("span");
    right.textContent=g.files.length+" file"+(g.files.length===1?"":"s")+" · "+fmtSize(g.size)+(plan.total?" · "+Math.round(g.size/plan.total*100)+"% of total":"");
    h.appendChild(left);h.appendChild(right);sec.appendChild(h);
    var bar=document.createElement("div");bar.className="bar";
    var fill=document.createElement("i");fill.style.width=(plan.total?Math.max(1,g.size/plan.total*100):0)+"%";
    bar.appendChild(fill);sec.appendChild(bar);
    var ul=document.createElement("ul");
    g.files.slice(0,200).forEach(function(f){
      var li=document.createElement("li");
      var a=document.createElement("b");a.style.fontWeight="normal";a.textContent=f.name;
      var b=document.createElement("span");b.textContent=fmtSize(f.size);
      li.appendChild(a);li.appendChild(b);ul.appendChild(li);
    });
    if(g.files.length>200){
      var li=document.createElement("li");li.textContent="…and "+(g.files.length-200)+" more (full list in the report)";
      ul.appendChild(li);
    }
    sec.appendChild(ul);wrap.appendChild(sec);
  });
}
function handle(fileList){
  var files=Array.prototype.slice.call(fileList||[]);
  if(!files.length){$("msg").textContent="No files selected.";return;}
  $("msg").textContent="";
  plan=analyze(files);render();
}
$("drop").addEventListener("click",function(){$("picker").click();});
$("drop").addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();$("picker").click();}});
$("picker").addEventListener("change",function(){handle($("picker").files);$("picker").value="";});
["dragenter","dragover"].forEach(function(ev){$("drop").addEventListener(ev,function(e){e.preventDefault();$("drop").className="drop over";});});
["dragleave","drop"].forEach(function(ev){$("drop").addEventListener(ev,function(e){e.preventDefault();$("drop").className="drop";});});
$("drop").addEventListener("drop",function(e){handle(e.dataTransfer.files);});
function download(name,text,type){
  var blob=new Blob([text],{type:type});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
}
$("dlTxt").onclick=function(){
  if(!plan)return;
  var lines=["SMART FILE ORGANIZER — PLAN","Generated locally in your browser. No files were moved.","",
  "Files: "+plan.count+"   Total: "+fmtSize(plan.total),""
  ];
  if(plan.dups.length){lines.push("POSSIBLE DUPLICATES (same name + size):");plan.dups.forEach(function(d){lines.push("  - "+d);});lines.push("");}
  Object.keys(plan.groups).sort().forEach(function(cat){
    var g=plan.groups[cat];
    lines.push(cat+"/  ("+g.files.length+" files, "+fmtSize(g.size)+")");
    g.files.forEach(function(f){lines.push("  "+f.name+"  ["+fmtSize(f.size)+"]");});
    lines.push("");
  });
  download("organization-report.txt",lines.join("\n"),"text/plain");
};
$("dlCsv").onclick=function(){
  if(!plan)return;
  function q(s){return '"'+String(s).replace(/"/g,'""')+'"';}
  var rows=[["file_name","extension","size_bytes","size_readable","suggested_folder"].join(",")];
  Object.keys(plan.groups).sort().forEach(function(cat){
    plan.groups[cat].files.forEach(function(f){
      rows.push([q(f.name),q(f.ext),f.size,q(fmtSize(f.size)),q(cat)].join(","));
    });
  });
  download("organization-plan.csv",rows.join("\n"),"text/csv");
};
$("reset").onclick=function(){plan=null;$("results").hidden=true;$("msg").textContent="";};
