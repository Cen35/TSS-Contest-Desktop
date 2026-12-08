const fs=require("fs"),path=require("path");
module.exports=async ({appOutDir})=>{
 const {Data,Resource}=await import("resedit");
 const {NtExecutable,NtExecutableResource}=await import("pe-library");
 const file=path.join(appOutDir,"TSS.exe");
 const exe=NtExecutable.from(fs.readFileSync(file)),res=NtExecutableResource.from(exe);
 const icons=Data.IconFile.from(fs.readFileSync(path.join(__dirname,"tss.ico"))).icons.map(i=>i.data);
 for(const group of Resource.IconGroupEntry.fromEntries(res.entries))
   Resource.IconGroupEntry.replaceIconsForResource(res.entries,group.id,group.lang,icons);
 res.outputResource(exe);
 fs.writeFileSync(file,Buffer.from(exe.generate()));
};
