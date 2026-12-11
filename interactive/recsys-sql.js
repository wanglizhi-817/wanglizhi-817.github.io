(() => {
  'use strict';
  const fmt = n => n.toLocaleString('en-US');
  const pct = n => n.toFixed(2) + '%';
  const q = (el, sel) => el.querySelector(sel);
  const set = (el, sel, value) => { const node = q(el,sel); if(node) node.textContent = value; };
  const range = (el, key) => q(el, '[data-input="'+key+'"]');
  function buttons(el, fn) {
    for (const button of el.querySelectorAll('button[data-val]')) button.addEventListener('click', () => {
      for (const b of el.querySelectorAll('button[data-val]')) b.setAttribute('aria-pressed',String(b===button));
      fn(button.dataset.val);
    });
  }
  for(const el of document.querySelectorAll('[data-rs]')) {
    const kind = el.dataset.rs;
    if(kind==='join') {
      const rows = [['e001','A','NULL'],['e002','B','1'],['e003','C','1'],['e004','D','NULL']];
      const captions = {inner:'INNER JOIN 仅保留匹配记录。',left:'LEFT JOIN 保留全部曝光，未匹配的右表字段为 NULL。',full:'FULL OUTER JOIN 同时保留孤立点击 e005。',semi:'LEFT SEMI JOIN 只输出匹配的左表字段，不会因右表重复而复制左表。',anti:'反连接只保留左表未匹配的记录。'};
      buttons(el, val => {
        const selection = val==='inner'||val==='semi' ? rows.slice(1,3) : val==='anti' ? [rows[0],rows[3]] : val==='full' ? [...rows,['e005','NULL','1']] : rows;
        const head = q(el,'thead th:last-child'); head.hidden = val==='semi'||val==='anti';
        const tbody = q(el,'[data-result]'); tbody.replaceChildren();
        for(const row of selection) {
          const tr=document.createElement('tr');
          for(const value of (head.hidden ? row.slice(0,2):row)){const td=document.createElement('td');td.textContent=value;tr.append(td);}
          tbody.append(tr);
        }
        for(const [name,show] of [['left',['left','full','anti'].includes(val)],['right',val==='full'],['both',val!=='anti']]) q(el,'[data-region="'+name+'"]').setAttribute('visibility',show?'visible':'hidden');
        set(el,'[data-caption]',captions[val]);
      });
    } else if(kind==='window') {
      const values=[1,0,1,1,0,1,0];
      buttons(el,val=>{
        const [start,end]=val==='all'?[0,4]:val==='past'?[0,3]:[2,4];
        [...el.querySelectorAll('.rs-sequence span')].forEach((node,i)=>node.classList.toggle('rs-selected',i>=start&&i<=end));
        const total=values.slice(start,end+1).reduce((a,b)=>a+b,0);
        set(el,'[data-sum]',total);set(el,'[data-avg]',(total/(end-start+1)).toFixed(2));
        set(el,'[data-frame]',val==='all'?'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW':val==='past'?'ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING':'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW');
      });
    } else if(kind==='date') {
      buttons(el,val=>{
        const date=new Date(Date.UTC(2026,11,5)-Number(val)*86400000).toISOString().slice(0,10).replaceAll('-','');
        set(el,'[data-start]',date);set(el,'[data-sql]',"WHERE ds BETWEEN '"+date+"' AND '20261204'");
      });
    } else if(kind==='smooth') {
      const exp=range(el,'exp'),click=range(el,'click');
      const update=()=>{const n=Number(exp.value);click.max=String(n);const c=Number(click.value);
        set(el,'[data-exp]',fmt(n));set(el,'[data-click]',fmt(c));set(el,'[data-raw]',pct(100*c/n));set(el,'[data-smooth]',pct(100*(c+5)/(n+100)));};
      exp.addEventListener('input',update);click.addEventListener('input',update);update();
    } else if(kind==='sampling') {
      const ctr=range(el,'ctr'), rate=range(el,'rate');
      const update=()=>{const c=Number(ctr.value),r=Number(rate.value),p=1000*c,n=Math.round((100000-p)*r/100);
        set(el,'[data-ctr]',c+'%');set(el,'[data-rate]',r+'%');set(el,'[data-pos]',fmt(p));set(el,'[data-neg]',fmt(n));
        set(el,'[data-after]',pct(100*p/(p+n)));set(el,'[data-reduction]',pct(100*(1-(p+n)/100000)));
        q(el,'[data-original-pos]').setAttribute('width',String(p*.0032));q(el,'[data-original-neg]').setAttribute('x',String(p*.0032));q(el,'[data-original-neg]').setAttribute('width',String((100000-p)*.0032));
        q(el,'[data-sampled-pos]').setAttribute('width',String(p*.0032));q(el,'[data-sampled-neg]').setAttribute('x',String(p*.0032));q(el,'[data-sampled-neg]').setAttribute('width',String(n*.0032));};
      ctr.addEventListener('input',update);rate.addEventListener('input',update);update();
    } else if(kind==='check') {
      const inputs=[...el.querySelectorAll('input[type=checkbox]')];const key='lizi-stack-recsys-sql-check-v2:'+location.pathname;
      try{const stored=JSON.parse(localStorage.getItem(key)||'[]');inputs.forEach((input,i)=>{input.checked=stored[i]===true;});}catch{}
      const update=()=>{const states=inputs.map(input=>input.checked);const count=states.filter(Boolean).length;q(el,'[data-progress]').value=count;set(el,'[data-count]',count+' / '+inputs.length);try{localStorage.setItem(key,JSON.stringify(states));}catch{}};
      for(const input of inputs) input.addEventListener('change',update);update();
    }
  }
})();