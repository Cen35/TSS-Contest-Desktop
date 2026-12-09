import {scoringPage} from './mobile/scoringPage.mjs'
import {requirementLines} from './mobile/requirementLines.mjs'
import assert from 'node:assert/strict'
const items=['省资格赛','省赛'].map((phase,i)=>({phase,category:'计分点',topic:phase+' 基础软件 团队总成绩',quote:'团队总成绩=团队实验成绩×'+(i?60:40)+'%+团队理论成绩×'+(i?40:60)+'%'}))
const result=scoringPage(items,'华为ICT')
const lines=requirementLines('数字营销效果可包括策略实施的预期效果、实际/模拟数据报告分析。所用数据真实、准确，建议标明来源。')
console.log(lines,JSON.stringify(result).slice(0,700))
assert.equal(result.conflicts.length,0)
assert.equal(result.scoring.length,2)
for(const item of items)assert(result.scoring.some(r=>r.scope.startsWith(item.phase)&&r.detail.replaceAll(' ','')===item.quote))
assert.equal(lines.length,1)
assert.match(lines[0],/营销效果.*建议标明来源/)
