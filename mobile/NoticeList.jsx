import React from "react";
import {noticeRows,sourceLabel} from "./noticeRows.mjs";
import {NoticePage} from "./NoticePage.jsx";


export default function NoticeList({items,tasks}){
  const rules=noticeRows(items.filter(r=>r.category==="注意事项"),tasks).map(({text,refs})=>{
    const pages=[...refs].filter(ref=>/^P\d+$/.test(ref));
    return {item:text,rule:text,source:pages.length?pages.join("、"):[...refs][0]};
  });
  const questions=items.filter(r=>r.category==="常见问题").map(r=>({
    item:r.topic||r.quote,rule:r.quote,source:[...new Set([...r.refs].map(sourceLabel))].join("、")
  }));
  const topics=[["参赛须知",rules],["常见问题",questions]].filter(([,rows])=>rows.length);
  return <NoticePage topics={topics}/>;
}
