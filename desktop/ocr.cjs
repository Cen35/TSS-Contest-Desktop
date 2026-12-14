const { execFile } = require("node:child_process")
const path = require("node:path")
const script = `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$method = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetGenericArguments().Count -eq 1 } | Select-Object -First 1
function Wait-Operation($op,$type) {
  $task = $method.MakeGenericMethod($type).Invoke($null,@($op))
  $task.GetAwaiter().GetResult()
}
$engine = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | Where-Object LanguageTag -Like 'zh*' | Select-Object -First 1
if (!$engine) { exit 12 }
$reader = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($engine)
$file = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:TSS_IMAGE)) ([Windows.Storage.StorageFile])
$stream = Wait-Operation ($file.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
$decoder = Wait-Operation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bitmap = Wait-Operation ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$result = Wait-Operation ($reader.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
$result.Lines | ForEach-Object { $_.Text }
`
module.exports = async function recognize(bytes) {
  const fs = require("node:fs/promises")
  if (!(bytes instanceof Uint8Array) || !bytes.length || bytes.length > 32*1024*1024) throw Error("请使用 32 MB 以内的图片")
  const dir = await fs.mkdtemp(path.join(require("node:os").tmpdir(),"tss-ocr-"))
  const file = path.join(dir,"source.png")
  try {
    await fs.writeFile(file,bytes)
    return await new Promise((resolve,reject)=>{
      const exe = path.join(process.env.SystemRoot,"System32","WindowsPowerShell","v1.0","powershell.exe")
      execFile(exe,["-NoProfile","-NonInteractive","-Command",script],{
        windowsHide:true, timeout:45000, env:{...process.env,TSS_IMAGE:file}
      },(error,out)=>{
        if(error) return reject(Error(error.code===12?"请先安装 Windows 中文语言包的光学字符识别功能":"图片识别失败，请尝试清晰的 PNG 或 JPG 截图"))
        if(!out.trim()) return reject(Error("未识别到文字，请换一张清晰的截图"))
        resolve(out.trim().replace(/(?<=[\u3400-\u9fff]) +(?=[\u3400-\u9fff])/g,""))
      })
    })
  } finally {
    await fs.rm(dir,{recursive:true,force:true,maxRetries:3})
  }
}
