import assert from 'node:assert/strict';
const styles=new Set(), prefs=new Map();
function doc(){
  return {createElement:()=>({remove(){styles.delete(this)}}),
    head:{appendChild(s){assert.equal(s.textContent,'#quickaccess_tab_7 { display: none !important; }');s.isConnected=true;styles.add(s)}}};
}
let open,close;
const popup={m_popup:{document:doc()}};
const manager={m_mapPopups:new Map([[1,popup]]),
  AddPopupCreatedCallback(fn){open=fn;return {Unregister(){open=null}}},
  AddPopupDestroyedCallback(fn){close=fn;return {Unregister(){close=null}}}};
class Node {
  FindNextFocusableChildInDirection(){}
  FindFocusableNode(){return this}
}
const orig=Node.prototype.FindFocusableNode;
Object.assign(globalThis,{
  window:{g_PopupManager:manager,__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit:{connect:()=>({_version:3})}},
  document:doc(),localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)},
  SP_JSX:{jsx:(type,props)=>({type,props})},SP_REACT:{useState:v=>[v,()=>{}]},
  DFL:{getGamepadNavigationTrees:()=>[{Root:new Node()}],
    afterPatch(p,k,fn){const old=p[k];p[k]=function(...a){return fn(a,old.apply(this,a))};return {unpatch(){p[k]=old}}}}
});
const {default:load}=await import('./dist/index.js');
const toggle=p=>p.content.type().props.children.props.children.props;
let p=load();
assert.equal(styles.size,2);
assert.ok(toggle(p).checked);
open({m_popup:{document:doc()}});
assert.equal(styles.size,3);
for(const id of [0,1,3,4,5,6,7,8,999]){
  const node=Object.assign(new Node(),{m_element:{id:'quickaccess_tab_'+id}});
  assert.equal(node.FindFocusableNode(),id===7?null:node);
}
toggle(p).onChange(false);
assert.equal(styles.size,0);
assert.equal(Node.prototype.FindFocusableNode,orig);
p.onDismount();
assert.ok(!open&&!close);
p=load();
assert.equal(toggle(p).checked,false);
assert.equal(styles.size,0);
toggle(p).onChange(true);
assert.equal(styles.size,2);
p.onDismount();
assert.equal(styles.size,0);
assert.equal(Node.prototype.FindFocusableNode,orig);
assert.ok(!open&&!close);
console.log('PASS: compiled plugin lifecycle, styles, focus filtering, persistence and cleanup');
